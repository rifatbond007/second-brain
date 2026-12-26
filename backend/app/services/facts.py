"""Keeps a reworded CV true to the original. The model may reword a line, not add to it."""

import re

NUMBER = re.compile(r"\d+(?:[.,]\d+)*")
WORD = re.compile(r"[^\W_][\w+#./&'’-]*")
# Words that say someone took part. Dropping them would claim more than the CV does.
MODEST = re.compile(r"\b(contribut|collaborat|assist|help|support|participat|apply|appli|learn|stud)", re.I)
# Typographic hyphens and spaces that some applicant tracking systems can't read.
PLAIN = str.maketrans({"\u2010": "-", "\u2011": "-", "\u00a0": " ", "\u202f": " ", "\u2009": " "})


def plain_characters(text: str) -> str:
    return text.translate(PLAIN)


def _words(text: str) -> set[str]:
    words = {w.rstrip(".,'’-/&").casefold() for w in WORD.findall(plain_characters(text))}
    return words | {part for word in words for part in re.split(r"[/&-]", word) if part}


def adds_nothing(line: str, source: str) -> bool:
    """False when a line has a placeholder, or a number or a name that isn't in the source.
    A name is a capitalised word that doesn't start a sentence, which includes most tools."""
    line = plain_characters(line)
    if not line.strip() or "[" in line:
        return False
    if set(NUMBER.findall(line)) - set(NUMBER.findall(source)):
        return False
    known = _words(source)
    for sentence in re.split(r"(?<=[.!?:])\s+", line.strip()):
        for i, word in enumerate(WORD.findall(sentence)):
            word = word.rstrip(".,'’-/&").removesuffix("'s").removesuffix("’s")
            inner_capital = any(c.isupper() for c in word[1:])  # "FastAPI" is a name anywhere
            if (inner_capital or (i > 0 and word[:1].isupper())) and word.casefold() not in known:
                if not all(p in known for p in re.split(r"[/&-]", word.casefold())):
                    return False
    return True


def is_faithful(new: str, old: str) -> bool:
    """True when `new` says what `old` says: the same numbers and names, no stronger claim,
    few words of its own and few left out."""
    if not adds_nothing(new, old) or not adds_nothing(old, new):
        return False
    modest = {m.casefold() for m in MODEST.findall(old)}
    if modest - {m.casefold() for m in MODEST.findall(new)}:
        return False
    # "Contributing" says the work is still going on, which "Contributed" doesn't.
    if re.match(r"\w+ing\b", old) and not re.match(r"\w+ing\b", new):
        return False
    # Compared by their first letters, so "building" and "built" differ but "build" doesn't.
    before, after = ({w[:5] for w in _words(text) if len(w) > 3} for text in (old, new))
    if modest and len(after - before) > 1:  # room for a stronger verb next to the modest one
        return False
    return all(len(a - b) <= max(2, 0.25 * len(a)) for a, b in ((after, before), (before, after)))
