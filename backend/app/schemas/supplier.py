from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class SupplierCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=150)
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    department_id: str


class SupplierUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None
    active: Optional[bool] = None


class DepartmentMin(BaseModel):
    id: str
    name: str
    class Config:
        from_attributes = True


class SupplierOut(BaseModel):
    id: str
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    department_id: str
    active: bool
    created_at: datetime
    department: Optional[DepartmentMin] = None
    product_count: int = 0

    class Config:
        from_attributes = True
