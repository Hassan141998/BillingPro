import uuid
import enum
from sqlalchemy import Column, String, Integer, DateTime, Enum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base


class TableStatus(str, enum.Enum):
    FREE = "FREE"
    OCCUPIED = "OCCUPIED"
    BILLING = "BILLING"


class OrderStatus(str, enum.Enum):
    OPEN = "OPEN"
    KITCHEN = "KITCHEN"
    READY = "READY"
    BILLED = "BILLED"


class RestaurantTable(Base):
    __tablename__ = "restaurant_tables"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    table_number = Column(Integer, nullable=False)
    capacity = Column(Integer, default=4)
    status = Column(Enum(TableStatus), default=TableStatus.FREE)
    department_id = Column(String, ForeignKey("departments.id"), nullable=False)

    department = relationship("Department", back_populates="tables")
    orders = relationship("RestaurantOrder", back_populates="table")


class RestaurantOrder(Base):
    __tablename__ = "restaurant_orders"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    table_id = Column(String, ForeignKey("restaurant_tables.id"), nullable=False)
    invoice_id = Column(String, ForeignKey("invoices.id"), nullable=True, unique=True)
    status = Column(Enum(OrderStatus), default=OrderStatus.OPEN)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    table = relationship("RestaurantTable", back_populates="orders")
    invoice = relationship("Invoice", back_populates="restaurant_order")
