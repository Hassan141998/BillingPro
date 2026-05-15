from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.db.database import get_db
from app.models.invoice import Invoice, InvoiceItem, InvoiceStatus
from app.models.product import Product
from app.models.stock_movement import StockMovement, MovementType
from app.schemas.invoice import InvoiceOut, InvoiceListOut, InvoiceCancelRequest
from app.core.security import get_current_user

router = APIRouter(prefix="/invoices", tags=["Invoices"])


@router.get("", response_model=InvoiceListOut)
def list_invoices(
    department_id: Optional[str] = Query(None),
    cashier_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    payment_method: Optional[str] = Query(None),
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    q = db.query(Invoice)
    if department_id:
        q = q.filter(Invoice.department_id == department_id)
    if cashier_id:
        q = q.filter(Invoice.cashier_id == cashier_id)
    if status:
        q = q.filter(Invoice.status == status)
    if payment_method:
        q = q.filter(Invoice.payment_method == payment_method)
    if from_date:
        q = q.filter(Invoice.created_at >= datetime.fromisoformat(from_date))
    if to_date:
        q = q.filter(Invoice.created_at <= datetime.fromisoformat(to_date + "T23:59:59"))

    total = q.count()
    invoices = q.order_by(Invoice.created_at.desc()).offset((page - 1) * limit).limit(limit).all()

    return InvoiceListOut(invoices=invoices, total=total, page=page, limit=limit)


@router.get("/{invoice_id}", response_model=InvoiceOut)
def get_invoice(invoice_id: str, db: Session = Depends(get_db), _=Depends(get_current_user)):
    invoice = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return invoice


@router.patch("/{invoice_id}/cancel")
def cancel_invoice(
    invoice_id: str,
    data: InvoiceCancelRequest,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    invoice = db.query(Invoice).filter(Invoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    if invoice.status == InvoiceStatus.CANCELLED:
        raise HTTPException(status_code=400, detail="Invoice already cancelled")

    invoice.status = InvoiceStatus.CANCELLED
    if data.reason:
        invoice.notes = f"Cancelled: {data.reason}"

    # Restore stock
    for item in invoice.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if product:
            product.stock_qty += item.qty
            movement = StockMovement(
                product_id=item.product_id,
                type=MovementType.ADJUSTMENT,
                qty_change=item.qty,
                note=f"Cancel invoice {invoice.invoice_number}",
            )
            db.add(movement)

    db.commit()
    return {"message": "Invoice cancelled and stock restored"}
