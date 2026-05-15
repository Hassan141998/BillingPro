from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class CustomerCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    credit_limit: float = 0
    department_id: str


class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    credit_limit: Optional[float] = None
    balance_due: Optional[float] = None
    active: Optional[bool] = None


class DepartmentMin(BaseModel):
    id: str
    name: str
    class Config:
        from_attributes = True


class CustomerOut(BaseModel):
    id: str
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    credit_limit: float
    balance_due: float
    loyalty_points: int
    department_id: str
    active: bool
    created_at: datetime
    department: Optional[DepartmentMin] = None
    invoice_count: int = 0

    class Config:
        from_attributes = True
