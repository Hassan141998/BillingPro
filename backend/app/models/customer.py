import uuid
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base


class Customer(Base):
    __tablename__ = "customers"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(150), nullable=False)
    phone = Column(String(50), nullable=True)
    email = Column(String(200), nullable=True)
    credit_limit = Column(Float, default=0)
    balance_due = Column(Float, default=0)
    loyalty_points = Column(Integer, default=0)
    department_id = Column(String, ForeignKey("departments.id"), nullable=False)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    department = relationship("Department", back_populates="customers")
    invoices = relationship("Invoice", back_populates="customer")
