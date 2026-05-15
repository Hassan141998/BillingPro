from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from app.models.department import DepartmentType


class DepartmentCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    type: DepartmentType
    tax_rate: float = Field(17.0, ge=0, le=100)


class DepartmentUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    type: Optional[DepartmentType] = None
    tax_rate: Optional[float] = Field(None, ge=0, le=100)
    active: Optional[bool] = None


class DepartmentCounts(BaseModel):
    products: int = 0
    users: int = 0
    invoices: int = 0


class DepartmentOut(BaseModel):
    id: str
    name: str
    type: DepartmentType
    tax_rate: float
    active: bool
    created_at: datetime
    counts: Optional[DepartmentCounts] = None

    class Config:
        from_attributes = True
