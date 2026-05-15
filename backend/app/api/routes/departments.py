from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.department import Department
from app.models.product import Product
from app.models.user import User
from app.models.invoice import Invoice
from app.schemas.department import DepartmentCreate, DepartmentUpdate, DepartmentOut, DepartmentCounts
from app.core.security import get_current_user, require_admin

router = APIRouter(prefix="/departments", tags=["Departments"])


@router.get("", response_model=List[DepartmentOut])
def get_departments(db: Session = Depends(get_db), _=Depends(get_current_user)):
    depts = db.query(Department).order_by(Department.created_at).all()
    result = []
    for dept in depts:
        out = DepartmentOut.model_validate(dept)
        out.counts = DepartmentCounts(
            products=db.query(Product).filter(Product.department_id == dept.id, Product.active == True).count(),
            users=db.query(User).filter(User.department_id == dept.id, User.active == True).count(),
            invoices=db.query(Invoice).filter(Invoice.department_id == dept.id).count(),
        )
        result.append(out)
    return result


@router.post("", response_model=DepartmentOut, status_code=201)
def create_department(
    data: DepartmentCreate,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    dept = Department(**data.model_dump())
    db.add(dept)
    db.commit()
    db.refresh(dept)
    return dept


@router.get("/{dept_id}", response_model=DepartmentOut)
def get_department(dept_id: str, db: Session = Depends(get_db), _=Depends(get_current_user)):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    return dept


@router.patch("/{dept_id}", response_model=DepartmentOut)
def update_department(
    dept_id: str,
    data: DepartmentUpdate,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(dept, field, value)
    db.commit()
    db.refresh(dept)
    return dept


@router.delete("/{dept_id}")
def delete_department(
    dept_id: str,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    dept = db.query(Department).filter(Department.id == dept_id).first()
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")

    invoice_count = db.query(Invoice).filter(Invoice.department_id == dept_id).count()
    if invoice_count > 0:
        dept.active = False
        db.commit()
        return {"message": "Department deactivated (has transaction history)", "deleted": False}

    db.delete(dept)
    db.commit()
    return {"message": "Department deleted", "deleted": True}
