"""Build HMT's public English company profile, without network or database access.

Requires Python, ReportLab and Pillow. Fonts are embedded as document subsets.
The defaults use Windows fonts; --font-* accepts equivalent local TrueType files.
Run from any directory: python scripts/build-company-profile.py
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
from io import BytesIO
import os
from pathlib import Path

from PIL import Image
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT = ROOT / "public/company/hmt-company-profile-en.pdf"
REVIEW_DATE = "31 December 2026"
SITE = "https://www.hmtkorea.com"
HOME_URL = f"{SITE}/en"
VERIFY_URL = f"{SITE}/en/about#company-verification"
GUIDE_URL = f"{SITE}/en/order-guide"
NOTICE_URL = "https://www.kita.net/board/notice/noticeDetail.do?postIndex=1864663"
AWARD_LIST_URL = (
    "https://kita.net/board/notice/fileDownload.do?"
    "fileIndex=EB9A19F38A698862E05B25DB0886CE37#page=85"
)

# Public identity confirmed by the site owner. Keep these values aligned with
# src/lib/store/company-verification.ts; omit unverified company statistics.
LEGAL_NAME_EN = "HANMI TRADING COMPANY"
LEGAL_NAME_KO = "주식회사 한미통상"
REGISTRATION = "128-86-58314"
EMAIL = "hanmi@hanmitrd.com"
ADDRESS = (
    "141-9, Gobong-ro 658beon-gil<br/>"
    "Ilsandong-gu, Goyang-si, Gyeonggi-do<br/>Republic of Korea"
)

PAGE_W, PAGE_H = A4
MARGIN = 42
CONTENT_W = PAGE_W - 2 * MARGIN
NAVY = colors.HexColor("#182235")
PINK = colors.HexColor("#F3328B")
MUTED = colors.HexColor("#5E6878")
LINE = colors.HexColor("#DCE1E8")
PALE_PINK = colors.HexColor("#FFF2F8")
PALE = colors.HexColor("#F5F7FA")
INK = colors.HexColor("#222D3D")


def find_font(value: str | None, candidates: list[str], label: str) -> Path:
    paths = [Path(value).expanduser()] if value else [Path(p) for p in candidates]
    for candidate in paths:
        if candidate.is_file():
            return candidate
    raise FileNotFoundError(
        f"Missing {label} TrueType font. Supply --font-{label} with a local font path."
    )


def register_fonts(args: argparse.Namespace) -> None:
    windows_fonts = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
    regular = find_font(args.font_regular, [
        str(windows_fonts / "segoeui.ttf"),
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ], "regular")
    bold = find_font(args.font_bold, [
        str(windows_fonts / "segoeuib.ttf"),
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ], "bold")
    korean = find_font(args.font_korean, [
        str(windows_fonts / "malgun.ttf"),
        "/usr/share/fonts/truetype/nanum/NanumGothic.ttf",
    ], "korean")
    for name, path in (("HMTRegular", regular), ("HMTBold", bold), ("HMTKorean", korean)):
        pdfmetrics.registerFont(TTFont(name, str(path)))
    pdfmetrics.registerFontFamily("HMTRegular", normal="HMTRegular", bold="HMTBold")


def paragraph(
    pdf: canvas.Canvas,
    text: str,
    x: float,
    top: float,
    width: float,
    size: float = 10.2,
    leading: float = 15.2,
    color: colors.Color = INK,
    font: str = "HMTRegular",
) -> float:
    """Draw a measured paragraph from a top coordinate; return its bottom."""
    style = ParagraphStyle(
        "HMT", fontName=font, fontSize=size, leading=leading,
        textColor=color, alignment=TA_LEFT, spaceBefore=0, spaceAfter=0,
        allowWidows=0, allowOrphans=0,
    )
    content = Paragraph(text, style)
    _, height = content.wrap(width, PAGE_H)
    bottom = top - height
    if x < MARGIN - 0.1 or x + width > PAGE_W - MARGIN + 0.1 or bottom < 62:
        raise ValueError(f"Paragraph exceeds the content bounds: {text[:80]}")
    content.drawOn(pdf, x, bottom)
    return bottom


def text(pdf: canvas.Canvas, value: str, x: float, y: float,
         size: float = 10, font: str = "HMTRegular", color: colors.Color = INK) -> None:
    if pdfmetrics.stringWidth(value, font, size) > PAGE_W - MARGIN - x + 0.1:
        raise ValueError(f"Single line exceeds the right margin: {value}")
    pdf.setFillColor(color)
    pdf.setFont(font, size)
    pdf.drawString(x, y, value)


def link(pdf: canvas.Canvas, label: str, url: str, x: float, y: float,
         size: float = 9.3, color: colors.Color = NAVY) -> None:
    text(pdf, label, x, y, size, "HMTBold", color)
    width = pdfmetrics.stringWidth(label, "HMTBold", size)
    pdf.setStrokeColor(color)
    pdf.setLineWidth(0.45)
    pdf.line(x, y - 2.5, x + width, y - 2.5)
    pdf.linkURL(url, (x, y - 4, x + width, y + size + 2), relative=0, thickness=0)


def brand_header(pdf: canvas.Canvas, label: str) -> None:
    text(pdf, "HMT", MARGIN, PAGE_H - 53, 17, "HMTBold", PINK)
    text(pdf, "KOREA", MARGIN + 42, PAGE_H - 53, 17, "HMTBold", NAVY)
    pdf.setFont("HMTRegular", 8)
    pdf.setFillColor(MUTED)
    pdf.drawRightString(PAGE_W - MARGIN, PAGE_H - 50, label)
    pdf.setStrokeColor(LINE)
    pdf.setLineWidth(0.6)
    pdf.line(MARGIN, PAGE_H - 70, PAGE_W - MARGIN, PAGE_H - 70)


def footer(pdf: canvas.Canvas, number: int) -> None:
    pdf.setStrokeColor(LINE)
    pdf.setLineWidth(0.6)
    pdf.line(MARGIN, 49, PAGE_W - MARGIN, 49)
    text(pdf, f"Public company information | Reviewed {REVIEW_DATE}", MARGIN, 33, 7.2, color=MUTED)
    pdf.setFont("HMTRegular", 7.2)
    pdf.drawRightString(PAGE_W - MARGIN, 33, f"{number:02d} / 02")


def section_label(pdf: canvas.Canvas, label: str, x: float, y: float) -> None:
    text(pdf, label.upper(), x, y, 8.1, "HMTBold", MUTED)


def draw_facility(pdf: canvas.Canvas) -> None:
    source = ROOT / "public/company/hmt-facility.webp"
    with Image.open(source) as original:
        image = original.convert("RGB")
        # Embed a print-appropriate copy in the PDF; the public source is untouched.
        image.thumbnail((720, 960), Image.Resampling.LANCZOS)
        compressed = BytesIO()
        image.save(compressed, "JPEG", quality=83, optimize=True)
        compressed.seek(0)
        width = 199
        height = width * image.height / image.width
        x, top = PAGE_W - MARGIN - width, 609
        pdf.drawImage(ImageReader(compressed), x, top - height,
                      width=width, height=height, mask="auto")
        paragraph(pdf, "HMT facility in Korea.<br/>Public company photograph.",
                  x, top - height - 9, width, 7.6, 11.2, MUTED)


def company_page(pdf: canvas.Canvas) -> None:
    brand_header(pdf, "COMPANY PROFILE / ENGLISH")
    text(pdf, "Company profile", MARGIN, 728, 30, "HMTBold", NAVY)
    paragraph(pdf,
              "Korean cosmetics wholesale for retail and distribution businesses.",
              MARGIN, 707, CONTENT_W, 12.3, 18, MUTED)
    paragraph(pdf,
              "HMT KOREA is operated by HANMI TRADING COMPANY. Browse brands, "
              "build a mixed-brand quotation and confirm your order with our Korea-based team.",
              MARGIN, 666, CONTENT_W, 10.5, 15.8)

    draw_facility(pdf)
    column_w = 284
    section_label(pdf, "Legal entity", MARGIN, 603)
    text(pdf, LEGAL_NAME_EN, MARGIN, 581, 12.5, "HMTBold", NAVY)
    text(pdf, LEGAL_NAME_KO, MARGIN, 559, 10.8, "HMTKorean", INK)
    section_label(pdf, "Korean business registration", MARGIN, 524)
    text(pdf, REGISTRATION, MARGIN, 500, 16, "HMTBold", NAVY)
    section_label(pdf, "Company address", MARGIN, 465)
    paragraph(pdf, ADDRESS, MARGIN, 451, column_w, 10.2, 15.4)
    section_label(pdf, "Business contact", MARGIN, 380)
    link(pdf, EMAIL, f"mailto:{EMAIL}", MARGIN, 359, 10)
    link(pdf, "hmtkorea.com/en", HOME_URL, MARGIN, 335, 10)

    pdf.setStrokeColor(LINE)
    pdf.line(MARGIN, 292, PAGE_W - MARGIN, 292)
    text(pdf, "Company export award", MARGIN, 269, 15, "HMTBold", NAVY)
    pdf.setFillColor(PALE)
    pdf.roundRect(MARGIN, 156, CONTENT_W, 96, 7, stroke=0, fill=1)
    text(pdf, "2025", MARGIN + 15, 220, 23, "HMTBold", NAVY)
    paragraph(pdf,
              "<b>USD 3 million Export Tower</b><br/>"
              "HANMI TRADING COMPANY received the award in 2025. "
              "KITA's official recipient list includes the company in the "
              "USD 3 million group, row 261 (PDF page 85; printed page 79).",
              MARGIN + 103, 238, CONTENT_W - 118, 9.6, 14.2)
    paragraph(pdf,
              "This award recognises company export performance. It does not certify "
              "individual products or brand distribution rights.",
              MARGIN, 142, CONTENT_W, 8, 11.3, MUTED)
    link(pdf, "Official KITA notice", NOTICE_URL, MARGIN, 100, 8.7)
    link(pdf, "Official recipient list - PDF page 85", AWARD_LIST_URL, MARGIN + 151, 100, 8.7)
    link(pdf, "Company identity and supporting references", VERIFY_URL, MARGIN, 76, 8.7)
    footer(pdf, 1)
    pdf.showPage()


def information_block(pdf: canvas.Canvas, number: str, title: str,
                      body: str, x: float, top: float, width: float) -> None:
    section_label(pdf, number, x, top)
    text(pdf, title, x, top - 22, 11.6, "HMTBold", NAVY)
    bottom = paragraph(pdf, body, x, top - 36, width, 9.5, 14.2, MUTED)
    if top - bottom > 111:
        raise ValueError(f"Information block is too tall: {title}")


def ordering_page(pdf: canvas.Canvas) -> None:
    brand_header(pdf, "WHOLESALE INFORMATION / ENGLISH")
    text(pdf, "Plan your wholesale order", MARGIN, 728, 26, "HMTBold", NAVY)
    paragraph(pdf,
              "A quotation-led process. Confirm your selection, availability and "
              "handover details with HMT before payment.",
              MARGIN, 706, CONTENT_W, 10.5, 15.8, MUTED)
    pdf.setFillColor(PALE_PINK)
    pdf.roundRect(MARGIN, 585, CONTENT_W, 80, 7, stroke=0, fill=1)
    text(pdf, "Over USD 1,000", MARGIN + 16, 633, 23, "HMTBold", NAVY)
    paragraph(pdf,
              "Product subtotal, excluding shipping. Each product's minimum order "
              "quantity (MOQ) also applies.",
              MARGIN + 16, 614, CONTENT_W - 32, 9.6, 14, INK)

    gap = 30
    width = (CONTENT_W - gap) / 2
    x1, x2 = MARGIN, MARGIN + width + gap
    blocks = [
        ("01", "Business account", "Create an account, verify your email and submit "
         "business evidence. Wholesale prices are available after business-account approval.", x1, 553),
        ("02", "Product selection", "Check the exact product, size, shade or pack format "
         "and listed MOQ before choosing quantities for your quotation.", x2, 553),
        ("03", "Mixed-brand quotations", "Add products across brands to one quote list. "
         "Our team confirms availability, final quantities and prices with your quotation.", x1, 431),
        ("04", "Payment confirmation", "Pay by bank transfer after the final quotation "
         "and invoice are confirmed. Excel and PDF invoices downloaded from the quote list are drafts.", x2, 431),
        ("05", "Order preparation", "Preparation time is confirmed with your quotation. "
         "It depends on products, stock, quantities and packing requirements. Confirm the schedule before collection.", x1, 309),
        ("06", "Collection and transport", "You appoint the carrier or freight forwarder. "
         "HMT prepares and hands over the goods at the agreed location in Korea; HMT does not book international transport.", x2, 309),
    ]
    for number, title, body, x, top in blocks:
        information_block(pdf, number, title, body, x, top, width)

    pdf.setStrokeColor(LINE)
    pdf.line(MARGIN, 183, PAGE_W - MARGIN, 183)
    text(pdf, "Prepare your request", MARGIN, 162, 12.5, "HMTBold", NAVY)
    paragraph(pdf,
              "Include your company, country, exact products or SKUs and quantities. "
              "Share your appointed forwarder and preferred handover details when available.",
              MARGIN, 148, CONTENT_W, 9.5, 14.1, MUTED)
    link(pdf, "Read the ordering guide", GUIDE_URL, MARGIN, 94, 9)
    link(pdf, "Browse the wholesale catalog", f"{SITE}/en/products", MARGIN + 190, 94, 9)
    text(pdf, "Confirm final order terms with HMT before payment and collection.",
         MARGIN, 69, 7.7, color=MUTED)
    footer(pdf, 2)
    pdf.showPage()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--font-regular")
    parser.add_argument("--font-bold")
    parser.add_argument("--font-korean")
    args = parser.parse_args()
    register_fonts(args)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    # This edition's explicit review date also gives repeatable PDF metadata/IDs.
    os.environ["SOURCE_DATE_EPOCH"] = str(int(datetime(2026, 12, 31, tzinfo=timezone.utc).timestamp()))
    pdf = canvas.Canvas(str(args.output), pagesize=A4, pageCompression=1, invariant=1)
    pdf.setTitle("HMT KOREA - English Company Profile")
    pdf.setAuthor(LEGAL_NAME_EN)
    pdf.setSubject("Company identity, export award references and wholesale order information")
    pdf.setCreator("HMT KOREA company profile builder")
    pdf.setKeywords("HMT KOREA, HANMI TRADING COMPANY, company profile, Korean cosmetics wholesale")
    company_page(pdf)
    ordering_page(pdf)
    pdf.save()
    print(f"Created {args.output.resolve()} ({args.output.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
