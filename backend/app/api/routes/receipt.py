from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from io import BytesIO
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from app.db.database import get_db
from app.models.invoice import Invoice
from app.core.security import decode_token
from app.core.config import settings

router = APIRouter(prefix="/receipt", tags=["Receipt"])


def format_currency(amount: float) -> str:
    return f"Rs {amount:,.2f}"


def generate_receipt_pdf(invoice: Invoice) -> BytesIO:
    buffer = BytesIO()
    width = 80 * mm
    height = 297 * mm
    c = canvas.Canvas(buffer, pagesize=(width, height))

    y = height - 10 * mm
    margin = 3 * mm
    line_h = 4.5 * mm

    def draw_text(x, txt, size=8, bold=False):
        nonlocal y
        c.setFont("Courier-Bold" if bold else "Courier", size)
        c.drawString(x, y, str(txt))

    def center_text(txt, size=8, bold=False):
        nonlocal y
        c.setFont("Courier-Bold" if bold else "Courier", size)
        c.drawCentredString(width / 2, y, str(txt))

    def divider():
        nonlocal y
        c.setDash(1, 2)
        c.line(margin, y, width - margin, y)
        c.setDash()
        y -= line_h

    def newline(n=1):
        nonlocal y
        y -= line_h * n

    # ── Header ────────────────────────────────────────────────
    center_text(settings.APP_NAME, size=13, bold=True)
    newline()
    dept_type = invoice.department.type.value if invoice.department else ""
    dept_label = {
        "MEDICAL": "Medical Store",
        "UTILITY": "Grocery Store",
        "RESTAURANT": "Restaurant"
    }.get(dept_type, "Store")
    center_text(dept_label, size=8)
    newline(1.5)
    divider()

    # ── Invoice Info ──────────────────────────────────────────
    draw_text(margin, f"Invoice#: {invoice.invoice_number}", size=8, bold=True)
    newline()
    draw_text(margin, f"Date: {invoice.created_at.strftime('%d %b %Y %H:%M')}", size=8)
    newline()
    draw_text(margin, f"Cashier: {invoice.cashier.name if invoice.cashier else '-'}", size=8)
    newline()
    if invoice.customer:
        draw_text(margin, f"Customer: {invoice.customer.name}", size=8)
        newline()
    divider()

    # ── Items Header ──────────────────────────────────────────
    c.setFont("Courier-Bold", 7)
    c.drawString(margin, y, "Item")
    c.drawString(35 * mm, y, "Qty")
    c.drawString(48 * mm, y, "Price")
    c.drawRightString(width - margin, y, "Total")
    newline()
    divider()

    # ── Items ─────────────────────────────────────────────────
    for item in invoice.items:
        c.setFont("Courier", 7)
        name = str(item.product_name)[:20]
        c.drawString(margin, y, name)
        c.drawString(35 * mm, y, str(item.qty))
        c.drawString(48 * mm, y, f"{item.unit_price:.0f}")
        c.drawRightString(width - margin, y, f"{item.line_total:.0f}")
        newline()
        if item.unit_label:
            c.setFont("Courier", 6)
            c.drawString(margin + 2, y, f"  [{item.unit_label}]")
            newline()

    divider()

    # ── Totals ────────────────────────────────────────────────
    def total_row(label, value, bold=False):
        nonlocal y
        c.setFont("Courier-Bold" if bold else "Courier", 8)
        c.drawString(margin, y, label)
        c.drawRightString(width - margin, y, value)
        y -= line_h

    total_row("Subtotal", format_currency(invoice.subtotal))
    if invoice.discount:
        total_row("Discount", f"-{format_currency(invoice.discount)}")
    total_row("GST (17%)", format_currency(invoice.tax_amount))
    divider()
    total_row("TOTAL", format_currency(invoice.total), bold=True)
    divider()
    total_row("Payment", invoice.payment_method.value, bold=True)

    newline(2)
    center_text("Thank you for your business!", size=7)
    newline()
    center_text("Powered by BillingPro", size=6)

    c.save()
    buffer.seek(0)
    return buffer


@router.get("/{invoice_id}")
def get_receipt(
    invoice_id: str,
    token: str = Query(None),       # Token passed as ?token=xxx in URL
    db: Session = Depends(get_db),
):
    # Verify token from query param (browser can't set headers when opening PDF)
    if not token:
        raise HTTPException(status_code=401, detail="Token required")

    try:
        payload = decode_token(token)
        if not payload.get("sub"):
            raise HTTPException(status_code=401, detail="Invalid token")
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    invoice = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    pdf_buffer = generate_receipt_pdf(invoice)
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'inline; filename="receipt-{invoice.invoice_number}.pdf"',
            "Cache-Control": "no-cache",
        },
    )
