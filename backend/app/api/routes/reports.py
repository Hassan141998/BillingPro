from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
from datetime import datetime
from app.db.database import get_db
from app.models.invoice import Invoice, InvoiceItem, InvoiceStatus
from app.models.expense import Expense
from app.models.product import Product
from app.models.department import Department
from app.models.user import User
from app.core.security import get_current_user

router = APIRouter(prefix="/reports", tags=["Reports"])


def date_filters(from_date: Optional[str], to_date: Optional[str], department_id: Optional[str]):
    filters = [Invoice.status == InvoiceStatus.PAID]
    if from_date:
        filters.append(Invoice.created_at >= datetime.fromisoformat(from_date))
    if to_date:
        filters.append(Invoice.created_at <= datetime.fromisoformat(to_date + "T23:59:59"))
    if department_id:
        filters.append(Invoice.department_id == department_id)
    return filters


@router.get("/summary")
def sales_summary(
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    department_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    filters = date_filters(from_date, to_date, department_id)
    invoices = db.query(Invoice).filter(*filters).all()
    revenue = sum(i.total for i in invoices)
    tax = sum(i.tax_amount for i in invoices)
    discount = sum(i.discount for i in invoices)
    count = len(invoices)
    return {
        "revenue": revenue,
        "tax": tax,
        "discount": discount,
        "transactions": count,
        "avg_bill": revenue / count if count else 0,
    }


@router.get("/by-department")
def revenue_by_department(
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    depts = db.query(Department).filter(Department.active == True).all()
    result = []
    for dept in depts:
        filters = [Invoice.status == InvoiceStatus.PAID, Invoice.department_id == dept.id]
        if from_date:
            filters.append(Invoice.created_at >= datetime.fromisoformat(from_date))
        if to_date:
            filters.append(Invoice.created_at <= datetime.fromisoformat(to_date + "T23:59:59"))
        invoices = db.query(Invoice).filter(*filters).all()
        result.append({
            "name": dept.name,
            "type": dept.type.value,
            "revenue": sum(i.total for i in invoices),
            "transactions": len(invoices),
        })
    return result


@router.get("/top-products")
def top_products(
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    department_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    filters = [Invoice.status == InvoiceStatus.PAID]
    if from_date:
        filters.append(Invoice.created_at >= datetime.fromisoformat(from_date))
    if to_date:
        filters.append(Invoice.created_at <= datetime.fromisoformat(to_date + "T23:59:59"))
    if department_id:
        filters.append(Invoice.department_id == department_id)

    rows = (
        db.query(
            InvoiceItem.product_id,
            InvoiceItem.product_name,
            func.sum(InvoiceItem.qty).label("total_qty"),
            func.sum(InvoiceItem.line_total).label("total_revenue"),
        )
        .join(Invoice, InvoiceItem.invoice_id == Invoice.id)
        .filter(*filters)
        .group_by(InvoiceItem.product_id, InvoiceItem.product_name)
        .order_by(func.sum(InvoiceItem.line_total).desc())
        .limit(20)
        .all()
    )
    return [{"product_id": r.product_id, "product_name": r.product_name, "total_qty": r.total_qty, "total_revenue": r.total_revenue} for r in rows]


@router.get("/tax")
def tax_report(
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    department_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    filters = date_filters(from_date, to_date, department_id)
    invoices = db.query(Invoice).filter(*filters).all()
    return [{"department": i.department.name if i.department else "", "subtotal": i.subtotal, "tax_amount": i.tax_amount, "total": i.total, "created_at": i.created_at} for i in invoices]


@router.get("/cashier")
def cashier_performance(
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    filters = [Invoice.status == InvoiceStatus.PAID]
    if from_date:
        filters.append(Invoice.created_at >= datetime.fromisoformat(from_date))
    if to_date:
        filters.append(Invoice.created_at <= datetime.fromisoformat(to_date + "T23:59:59"))

    rows = (
        db.query(Invoice.cashier_id, func.sum(Invoice.total).label("revenue"), func.count(Invoice.id).label("transactions"))
        .filter(*filters)
        .group_by(Invoice.cashier_id)
        .all()
    )
    result = []
    for r in rows:
        user = db.query(User).filter(User.id == r.cashier_id).first()
        result.append({"cashier_name": user.name if user else "Unknown", "revenue": r.revenue or 0, "transactions": r.transactions})
    return result


@router.get("/pnl")
def profit_and_loss(
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    department_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    filters = date_filters(from_date, to_date, department_id)
    invoices = db.query(Invoice).filter(*filters).all()
    revenue = sum(i.total for i in invoices)

    # COGS from invoice items × cost_price
    cogs = 0
    for inv in invoices:
        for item in inv.items:
            if item.product and item.product.cost_price:
                cogs += item.product.cost_price * item.qty

    # Expenses
    exp_filters = []
    if from_date:
        exp_filters.append(Expense.date >= datetime.fromisoformat(from_date))
    if to_date:
        exp_filters.append(Expense.date <= datetime.fromisoformat(to_date + "T23:59:59"))
    if department_id:
        exp_filters.append(Expense.department_id == department_id)
    total_expenses = sum(e.amount for e in db.query(Expense).filter(*exp_filters).all())

    gross_profit = revenue - cogs
    net_profit = gross_profit - total_expenses

    return {
        "revenue": revenue,
        "cogs": cogs,
        "gross_profit": gross_profit,
        "total_expenses": total_expenses,
        "net_profit": net_profit,
    }
