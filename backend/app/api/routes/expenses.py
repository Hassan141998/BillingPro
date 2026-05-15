from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.db.database import get_db
from app.models.expense import Expense
from app.schemas.expense import ExpenseCreate, ExpenseOut
from app.core.security import get_current_user

router = APIRouter(prefix="/expenses", tags=["Expenses"])


@router.get("", response_model=List[ExpenseOut])
def list_expenses(
    department_id: Optional[str] = Query(None),
    from_date: Optional[str] = Query(None, alias="from"),
    to_date: Optional[str] = Query(None, alias="to"),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    q = db.query(Expense)
    if department_id:
        q = q.filter(Expense.department_id == department_id)
    if from_date:
        q = q.filter(Expense.date >= datetime.fromisoformat(from_date))
    if to_date:
        q = q.filter(Expense.date <= datetime.fromisoformat(to_date + "T23:59:59"))
    return q.order_by(Expense.date.desc()).all()


@router.post("", response_model=ExpenseOut, status_code=201)
def create_expense(data: ExpenseCreate, db: Session = Depends(get_db), _=Depends(get_current_user)):
    expense = Expense(**data.model_dump())
    if not expense.date:
        expense.date = datetime.utcnow()
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense
