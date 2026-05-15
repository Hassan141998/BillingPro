from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.models.restaurant import TableStatus, OrderStatus


class RestaurantTableOut(BaseModel):
    id: str
    table_number: int
    capacity: int
    status: TableStatus
    department_id: str
    active_order: Optional[dict] = None

    class Config:
        from_attributes = True


class RestaurantOrderOut(BaseModel):
    id: str
    table_id: str
    invoice_id: Optional[str] = None
    status: OrderStatus
    created_at: datetime
    table: Optional[dict] = None
    invoice_items: Optional[List[dict]] = None

    class Config:
        from_attributes = True


class OpenOrderRequest(BaseModel):
    table_id: str


class UpdateOrderStatusRequest(BaseModel):
    order_id: str
    status: OrderStatus
