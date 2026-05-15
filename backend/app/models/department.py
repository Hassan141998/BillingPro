import uuid
from sqlalchemy import Column, String, Float, Boolean, DateTime, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.db.database import Base


class DepartmentType(str, enum.Enum):
    MEDICAL = "MEDICAL"
    UTILITY = "UTILITY"
    RESTAURANT = "RESTAURANT"


class Department(Base):
    __tablename__ = "departments"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(100), nullable=False)
    type = Column(Enum(DepartmentType), nullable=False)
    tax_rate = Column(Float, default=17.0)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    users = relationship("User", back_populates="department")
    products = relationship("Product", back_populates="department")
    invoices = relationship("Invoice", back_populates="department")
    suppliers = relationship("Supplier", back_populates="department")
    customers = relationship("Customer", back_populates="department")
    expenses = relationship("Expense", back_populates="department")
    tables = relationship("RestaurantTable", back_populates="department")
