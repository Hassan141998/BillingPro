from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from app.models.invoice import PaymentMethod, InvoiceStatus


class SaleItem(BaseModel):
    product_id: str
    product_name: str
    unit_label: str
    qty: float = Field(..., gt=0)
    unit_price: float = Field(..., gt=0)
    line_total: float = Field(..., gt=0)


class SaleCreate(BaseModel):
    department_id: str
    customer_id: Optional[str] = None
    customer_name: Optional[str] = None
    items: List[SaleItem]
    subtotal: float
    tax_amount: float
    discount: float = 0
    total: float
    payment_method: PaymentMethod
    notes: Optional[str] = None


class InvoiceItemOut(BaseModel):
    id: str
    product_id: str
    product_name: str
    unit_label: str
    qty: float
    unit_price: float
    line_total: float

    class Config:
        from_attributes = True


class CustomerMin(BaseModel):
    id: str
    name: str
    phone: Optional[str] = None
    class Config:
        from_attributes = True


class CashierMin(BaseModel):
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


class InvoiceOut(BaseModel):
    id: str
    invoice_number: str
    department_id: str
    customer_id: Optional[str] = None
    cashier_id: str
    subtotal: float
    tax_amount: float
    discount: float
    total: float
    payment_method: PaymentMethod
    status: InvoiceStatus
    notes: Optional[str] = None
    created_at: datetime
    items: List[InvoiceItemOut] = []
    customer: Optional[CustomerMin] = None
    cashier: Optional[CashierMin] = None
    department: Optional[DepartmentMin] = None

    class Config:
        from_attributes = True


class InvoiceListOut(BaseModel):
    invoices: List[InvoiceOut]
    total: int
    page: int
    limit: int


class InvoiceCancelRequest(BaseModel):
    reason: Optional[str] = None
