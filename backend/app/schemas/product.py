from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from app.models.product import UnitType


class SupplierMin(BaseModel):
    id: str
    name: str
    class Config:
        from_attributes = True


class DepartmentMin(BaseModel):
    id: str
    name: str
    type: str
    class Config:
        from_attributes = True


class ProductCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    generic_name: Optional[str] = None
    category: Optional[str] = None
    department_id: str
    base_price: float = Field(..., gt=0)
    price_per_kg: Optional[float] = None
    unit_type: UnitType
    stock_qty: float = 0
    reorder_level: float = 10
    batch_number: Optional[str] = None
    expiry_date: Optional[datetime] = None
    supplier_id: Optional[str] = None
    barcode: Optional[str] = None
    requires_prescription: bool = False
    controlled_substance: bool = False
    cost_price: Optional[float] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    generic_name: Optional[str] = None
    category: Optional[str] = None
    base_price: Optional[float] = None
    price_per_kg: Optional[float] = None
    unit_type: Optional[UnitType] = None
    stock_qty: Optional[float] = None
    reorder_level: Optional[float] = None
    batch_number: Optional[str] = None
    expiry_date: Optional[datetime] = None
    supplier_id: Optional[str] = None
    barcode: Optional[str] = None
    requires_prescription: Optional[bool] = None
    controlled_substance: Optional[bool] = None
    cost_price: Optional[float] = None
    active: Optional[bool] = None


class ProductOut(BaseModel):
    id: str
    name: str
    generic_name: Optional[str] = None
    category: Optional[str] = None
    department_id: str
    base_price: float
    price_per_kg: Optional[float] = None
    unit_type: UnitType
    stock_qty: float
    reorder_level: float
    batch_number: Optional[str] = None
    expiry_date: Optional[datetime] = None
    barcode: Optional[str] = None
    requires_prescription: bool
    controlled_substance: bool
    cost_price: Optional[float] = None
    active: bool
    created_at: datetime
    supplier: Optional[SupplierMin] = None
    department: Optional[DepartmentMin] = None

    class Config:
        from_attributes = True
