"""Splits a CV into lines and writes them as a plain one-column Word file that applicant
tracking systems can read. Every line is kept, in its original order."""

import io
import re
from dataclasses import dataclass

import docx
from docx.shared import Pt, RGBColor

CONTROL = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")  # not allowed in the XML inside a DOCX
BULLET = re.compile(r"^[•●▪◦‣∙·*–—-]\s*")
HEADING = re.compile(
    r"(?:[\w&]+ ){0,2}(?:experience|employment|education|skills|technologies|projects|awards|honou?rs"
    r"|summary|profile|objective|achievements|certifications?|languages|interests|hobbies|leadership"
    r"|publications|references|volunteering|activities|training|courses)(?: (?:&|and) \w+)?:?",
    re.I,
)
SHOUTED = re.compile(r"(?=.{7,40}$)[^\W\d_a-z]+(?: (?:&|[^\W\d_a-z]+))*")
SKILLS = re.compile(r"skills|technologies", re.I)
MONTH = r"(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? |\d{1,2}[/.])?"
DATE = rf"{MONTH}(?:19|20)\d\d"
DATES = re.compile(rf"\(?{DATE}(?:\s*(?:-|–|—|to)\s*(?:{DATE}|present|now|current|ongoing))?\)?", re.I)


@dataclass
class Line:
    text: str
    kind: str = "text"  # name, heading, entry, bullet or text
    section: str = ""


def read_lines(text: str) -> list[Line]:
    """Lines a PDF wrapped are joined again, as are bullet signs on their own line. Dates on
    their own line join the line above."""
    raw = [line.strip() for line in text.splitlines() if line.strip()]
    full = max(60, 0.92 * max(map(len, raw), default=0))
    lines: list[Line] = []
    open_line = 0  # length of the line above, if its text may continue
    section = ""
    for item in raw:
        content = BULLET.sub("", item)
        is_bullet = content != item
        is_heading = not is_bullet and (HEADING.fullmatch(content) or SHOUTED.fullmatch(content))
        # A line was wrapped if the next word wouldn't have fitted on it.
        wrapped = open_line and open_line + 1 + len(item.split()[0]) >= full
        if not lines and len(content.split()) <= 6:
            lines.append(Line(content, "name"))
        elif not is_bullet and not is_heading and (wrapped or (lines and not lines[-1].text)):
            lines[-1].text = f"{lines[-1].text} {content}".strip()
        elif is_heading:
            section = content
            lines.append(Line(content, "heading", section))
        elif not is_bullet and DATES.fullmatch(content) and lines[-1].kind in ("text", "entry"):
            lines[-1].text += f" | {content}"
            lines[-1].kind = "entry"
        else:
            lines.append(Line(content, "bullet" if is_bullet else "text", section))
        may_continue = lines[-1].kind in ("text", "bullet") and item[-1] not in ".!?:;"
        open_line = len(item) if may_continue else 0
    return _label_skills([line for line in lines if line.text])


def _label_skills(lines: list[Line]) -> list[Line]:
    """Puts a group name in front of its list: "Cloud", "AWS, Azure" -> "Cloud: AWS, Azure"."""
    output: list[Line] = []
    for line in lines:
        above = output[-1] if output else None
        if (
            above
            and above.kind == line.kind == "text"
            and SKILLS.search(line.section)
            and "," in line.text
            and not re.search(r"[,:|]", above.text)
        ):
            above.text += f": {line.text}"
        else:
            output.append(line)
    return output


def build_docx(lines: list[Line]) -> bytes:
    doc = docx.Document()
    normal = doc.styles["Normal"]
    normal.font.name, normal.font.size = "Calibri", Pt(11)
    normal.paragraph_format.space_after = Pt(4)
    for style in ("Title", "Heading 1"):
        doc.styles[style].font.color.rgb = RGBColor(0, 0, 0)
    doc.core_properties.author, doc.core_properties.comments = "", ""
    styles = {"name": "Title", "heading": "Heading 1", "bullet": "List Bullet"}
    for line in lines:
        run = doc.add_paragraph(style=styles.get(line.kind)).add_run(CONTROL.sub("", line.text))
        if line.kind == "entry":
            run.bold = True
    out = io.BytesIO()
    doc.save(out)
    return out.getvalue()
