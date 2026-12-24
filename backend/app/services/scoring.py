"""Deterministic scoring. Agents judge evidence; the arithmetic happens here, so the
same judgements always give the same score and every point can be explained."""

import re
from collections.abc import Iterable

STATUS_VALUE = {"matched": 1.0, "partial": 0.5, "missing": 0.0}
FIT_VALUE = {"meets": 1.0, "partial": 0.5, "below": 0.0}
WEIGHTS = {"required": 55, "preferred": 15, "experience": 20, "education": 10}


def clamp(value: float) -> int:
    return round(min(100, max(0, value)))


def weighted_score(items: Iterable[tuple[float, float]]) -> int:
    items = list(items)
    total = sum(weight for weight, _ in items)
    return round(100 * sum(weight * value for weight, value in items) / total) if total else 0


def score_match(requirements: list[dict], experience: dict, education: dict) -> tuple[int, list[dict]]:
    """Weighted average of the parts the job actually asks for."""
    parts: list[tuple[str, str, float]] = []
    for key, label, required in (
        ("required", "Required skills", True),
        ("preferred", "Preferred skills", False),
    ):
        values = [STATUS_VALUE[r["status"]] for r in requirements if r["required"] is required]
        if values:
            parts.append((key, label, sum(values) / len(values)))
    if experience["required_years"] > 0:
        parts.append(("experience", "Experience", FIT_VALUE[experience["status"]]))
    if education["requirement"]:
        parts.append(("education", "Education", FIT_VALUE[education["status"]]))

    total = sum(WEIGHTS[key] for key, _, _ in parts)
    breakdown = [
        {"label": label, "score": round(value * 100), "weight": round(100 * WEIGHTS[key] / total)}
        for key, label, value in parts
    ]
    return weighted_score((WEIGHTS[key], value) for key, _, value in parts), breakdown


EMAIL = re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+")
PHONE = re.compile(r"\+?\(?\d[\d ().-]{7,}\d")
YEAR_RANGE = re.compile(r"(?:\d{1,2}[./-])?(?:19|20)\d\d\s*[-\u2013\u2014]\s*(?:\d{1,2}[./-])?(?:19|20)\d\d")
HEADINGS = {
    "Education": r"education(?:al)?|academic (?:background|qualifications?|history)",
    "Skills": r"(?:[\w&]+ ){0,2}skills|technologies|core competenc(?:y|ies)",
    "Experience or Projects": (
        r"(?:[\w&]+ ){0,2}(?:experience|projects?)|employment|internships?"
        r"|(?:work|career|professional) (?:history|background)"
    ),
}


def _has_heading(text: str, pattern: str) -> bool:
    """A heading alone on its line, or followed by a colon and its content."""
    return re.search(rf"^\W*(?:{pattern})\b(?:[^\n]{{0,25}}$|\s*:)", text, re.I | re.M) is not None


def _has_phone(text: str) -> bool:
    numbers = PHONE.findall(YEAR_RANGE.sub(" ", text))
    return any(9 <= sum(c.isdigit() for c in n) <= 15 for n in numbers)


def ats_checks(text: str, layout: dict) -> list[dict]:
    """Things that commonly stop applicant tracking systems from reading a CV."""
    words = len(text.split())
    missing = [name for name, pattern in HEADINGS.items() if not _has_heading(text, pattern)]
    pages = layout.get("pages")
    checks = [
        ("Email address found", 15, bool(EMAIL.search(text)), "Add a plain-text email address."),
        ("Phone number found", 10, _has_phone(text), "Add a phone number with country code."),
        (
            "Standard section headings",
            25,
            not missing,
            f"No clear heading for: {', '.join(missing)}. Put each on its own line.",
        ),
        (
            "Single-column layout",
            20,
            not layout.get("multi_column"),
            "Multiple columns can be read in the wrong order. Use one column.",
        ),
        ("No tables", 10, not layout.get("tables"), "Move table content into plain lines or bullets."),
        ("No images", 5, not layout.get("images"), "Remove photos and icons; many systems ignore them."),
        (
            "Suitable length",
            15,
            150 <= words <= 1200 and (pages is None or pages <= 2),
            f"Your CV has {words} words{f' on {pages} page(s)' if pages else ''}. "
            "Aim for 1-2 pages and 150-1200 words.",
        ),
    ]
    return [
        {"label": label, "weight": weight, "passed": passed, "fix": "" if passed else fix}
        for label, weight, passed, fix in checks
    ]
