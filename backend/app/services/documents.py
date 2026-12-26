"""Text and layout extraction from uploaded PDF and DOCX files."""

import io
import logging
import re
import threading
import zipfile

import docx
import pymupdf
from docx.table import Table
from docx.text.paragraph import Paragraph

log = logging.getLogger(__name__)
PDF = "application/pdf"
DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
MAX_PAGES = 15
_pdf_lock = threading.Lock()  # MuPDF is not thread-safe and uploads run in threads
MAX_UNZIPPED_BYTES = 60 * 1024 * 1024


class DocumentError(Exception):
    """The file can't be used; the message is shown to the user."""


def detect_type(data: bytes) -> str:
    """Trust the file's bytes, not its name or the browser's content type."""
    if data[:1024].lstrip().startswith(b"%PDF-"):
        return PDF
    if data.startswith(b"PK"):
        try:
            with zipfile.ZipFile(io.BytesIO(data)) as archive:
                # Checked before parsing: a small zip can expand to gigabytes.
                if sum(i.file_size for i in archive.infolist()) > MAX_UNZIPPED_BYTES:
                    raise DocumentError("This document is too large when unpacked.")
                if "word/document.xml" in archive.namelist():
                    return DOCX
        except zipfile.BadZipFile:
            pass
    raise DocumentError("Upload a PDF or DOCX file.")


def extract(data: bytes, content_type: str, max_chars: int) -> tuple[str, dict]:
    try:
        text, layout = _pdf(data) if content_type == PDF else _docx(data)
    except DocumentError:
        raise
    except Exception as exc:  # parsers raise many types on damaged files
        raise DocumentError("This file couldn't be read. It may be damaged.") from exc

    # NUL bytes appear in some PDFs and PostgreSQL text columns reject them.
    text = re.sub(r"[ \t]+", " ", text.replace("\x00", ""))
    text = re.sub(r"\n\s*\n+", "\n\n", text).strip()
    if len(text) < 100:
        raise DocumentError(
            "Almost no text was found. If this is a scan or image, export your CV as a text PDF or DOCX."
        )
    layout["truncated"] = len(text) > max_chars
    return text[:max_chars], layout


def contact_links(data: bytes, content_type: str) -> list[str]:
    """Web addresses behind the first lines of a CV, where "LinkedIn" is often just a label."""
    links: list[str] = []
    try:
        if content_type == PDF:
            with _pdf_lock, pymupdf.open(stream=data, filetype="pdf") as doc:
                top = doc[0].rect.height * 0.2
                links = [link.get("uri", "") for link in doc[0].get_links() if link["from"].y0 < top]
        else:
            doc = docx.Document(io.BytesIO(data))
            links = [h.url for p in doc.paragraphs[:6] for h in p.hyperlinks]
    except Exception:
        log.exception("Could not read the links of a CV")
    # A bare address such as https://github.com/ leads to nobody's page.
    return [link for link in dict.fromkeys(links) if re.match(r"https?://[^/]+/.", link)][:6]


def _pdf(data: bytes) -> tuple[str, dict]:
    with _pdf_lock, pymupdf.open(stream=data, filetype="pdf") as doc:
        if doc.needs_pass:
            raise DocumentError("This PDF is password protected. Upload an unlocked copy.")
        if doc.page_count > MAX_PAGES:
            raise DocumentError(f"This PDF has {doc.page_count} pages. Upload a CV of {MAX_PAGES} or fewer.")
        pages = list(doc)
        return "\n\n".join(page.get_text() for page in pages), {
            "pages": len(pages),
            "images": any(page.get_images() for page in pages),
            "tables": any(page.find_tables().tables for page in pages),
            "multi_column": any(_is_multi_column(page) for page in pages),
        }


def _beside(a: tuple, b: tuple) -> bool:
    apart = a[2] <= b[0] or b[2] <= a[0]
    return apart and min(a[3], b[3]) - max(a[1], b[1]) > 5


def _is_multi_column(page: pymupdf.Page) -> bool:
    """True when two text columns, or a sidebar and a text column, sit side by side."""
    blocks = [b for b in page.get_text("blocks") if b[6] == 0 and b[4].strip()]
    wide = [b for b in blocks if len(b[4].strip()) > 60]
    if sum(any(_beside(a, b) for b in wide) for a in wide) >= 4:
        return True
    # Sidebar entries are short but share a left edge. Right-aligned dates and places
    # beside a job title don't, because their lengths differ.
    edges: dict[int, list[str]] = {}
    for block in blocks:
        if block not in wide and any(_beside(block, b) for b in wide):
            edges.setdefault(round(block[0] / 3), []).append(block[4].strip())
    return any(len(texts) >= 3 and sum(map(len, texts)) >= 40 for texts in edges.values())


def _docx(data: bytes) -> tuple[str, dict]:
    doc = docx.Document(io.BytesIO(data))
    lines: list[str] = []
    for section in doc.sections:
        # Contact details often live in the header, which the body doesn't include.
        if not section.header.is_linked_to_previous:
            lines += _docx_lines(section.header)
    lines += _docx_lines(doc)
    columns = doc.element.body.xpath(".//w:sectPr/w:cols/@w:num")
    return "\n".join(lines), {
        "pages": None,  # DOCX has no fixed page count
        "images": bool(doc.inline_shapes),
        "tables": bool(doc.tables),
        "multi_column": any(int(n) > 1 for n in columns),
    }


def _docx_lines(container) -> list[str]:
    lines = []
    for block in container.iter_inner_content():
        if isinstance(block, Paragraph):
            lines.append(block.text)
        elif isinstance(block, Table):
            for row in block.rows:
                cells = dict.fromkeys(c.text.strip() for c in row.cells)  # merged cells repeat
                lines.append(" | ".join(c for c in cells if c))
    return lines
