from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from app.db.database import get_db
from app.models.invoice import Invoice, InvoiceItem, InvoiceStatus
from app.models.product import Product
from app.models.customer import Customer
from app.models.department import Department
from app.models.stock_movement import StockMovement, MovementType
from app.schemas.invoice import SaleCreate, InvoiceOut
from app.core.security import get_current_user
import math

router = APIRouter(prefix="/pos", tags=["POS"])


def generate_invoice_number(dept_type: str) -> str:
    prefix = {"MEDICAL": "MED", "UTILITY": "UTL", "RESTAURANT": "RST"}.get(dept_type, "INV")
    ts = str(int(datetime.utcnow().timestamp()))[-8:]
    return f"{prefix}-{ts}"


@router.post("", response_model=InvoiceOut, status_code=201)
def process_sale(
    data: SaleCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Validate department
    dept = db.query(Department).filter(Department.id == data.department_id, Department.active == True).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")

    # Handle customer
    customer_id = data.customer_id
    if not customer_id and data.customer_name:
        customer = db.query(Customer).filter(
            Customer.name == data.customer_name,
            Customer.department_id == data.department_id
        ).first()
        if not customer:
            customer = Customer(
                name=data.customer_name,
                department_id=data.department_id,
            )
            db.add(customer)
            db.flush()
        customer_id = customer.id

    invoice_number = generate_invoice_number(dept.type.value)
    status = InvoiceStatus.PENDING if data.payment_method.value == "CREDIT" else InvoiceStatus.PAID

    # Create invoice
    invoice = Invoice(
        invoice_number=invoice_number,
        department_id=data.department_id,
        customer_id=customer_id,
        cashier_id=current_user.id,
        subtotal=data.subtotal,
        tax_amount=data.tax_amount,
        discount=data.discount,
        total=data.total,
        payment_method=data.payment_method,
        status=status,
        notes=data.notes,
    )
    db.add(invoice)
    db.flush()

    # Create items and deduct stock
    for item_data in data.items:
        product = db.query(Product).filter(Product.id == item_data.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item_data.product_id} not found")

        item = InvoiceItem(
            invoice_id=invoice.id,
            product_id=item_data.product_id,
            product_name=item_data.product_name,
            unit_label=item_data.unit_label,
            qty=item_data.qty,
            unit_price=item_data.unit_price,
            line_total=item_data.line_total,
        )
        db.add(item)

        # Deduct stock
        product.stock_qty -= item_data.qty

        # Log movement
        movement = StockMovement(
            product_id=item_data.product_id,
            type=MovementType.SALE,
            qty_change=-item_data.qty,
            note=f"Sale {invoice_number}",
        )
        db.add(movement)

    # Update credit balance
    if data.payment_method.value == "CREDIT" and customer_id:
        customer = db.query(Customer).filter(Customer.id == customer_id).first()
        if customer:
            customer.balance_due += data.total

    # Loyalty points (1 point per Rs 100)
    if customer_id:
        customer = db.query(Customer).filter(Customer.id == customer_id).first()
        if customer:
            customer.loyalty_points += math.floor(data.total / 100)

    db.commit()
    db.refresh(invoice)
    return invoice
