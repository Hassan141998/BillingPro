from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class ExpenseCreate(BaseModel):
    department_id: str
    category: str
    amount: float = Field(..., gt=0)
    description: Optional[str] = None
    date: Optional[datetime] = None


class DepartmentMin(BaseModel):
    id: str
    name: str
    class Config:
        from_attributes = True


class ExpenseOut(BaseModel):
    id: str
    department_id: str
    category: str
    amount: float
    description: Optional[str] = None
    date: datetime
    created_at: datetime
    department: Optional[DepartmentMin] = None

    class Config:
        from_attributes = True
