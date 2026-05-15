import uuid
import enum
from sqlalchemy import Column, String, Float, Boolean, DateTime, Enum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base


class UnitType(str, enum.Enum):
    TABLET = "TABLET"
    WEIGHT = "WEIGHT"
    PIECE = "PIECE"
    LITRE = "LITRE"
    PLATE = "PLATE"


class Product(Base):
    __tablename__ = "products"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(200), nullable=False)
    generic_name = Column(String(200), nullable=True)
    category = Column(String(100), nullable=True)
    department_id = Column(String, ForeignKey("departments.id"), nullable=False)
    base_price = Column(Float, nullable=False)
    price_per_kg = Column(Float, nullable=True)
    unit_type = Column(Enum(UnitType), nullable=False)
    stock_qty = Column(Float, default=0)
    reorder_level = Column(Float, default=10)
    batch_number = Column(String(100), nullable=True)
    expiry_date = Column(DateTime, nullable=True)
    supplier_id = Column(String, ForeignKey("suppliers.id"), nullable=True)
    barcode = Column(String(100), nullable=True)
    requires_prescription = Column(Boolean, default=False)
    controlled_substance = Column(Boolean, default=False)
    cost_price = Column(Float, nullable=True)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    department = relationship("Department", back_populates="products")
    supplier = relationship("Supplier", back_populates="products")
    invoice_items = relationship("InvoiceItem", back_populates="product")
    stock_movements = relationship("StockMovement", back_populates="product")
