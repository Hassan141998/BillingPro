from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from datetime import datetime, timedelta
from app.db.database import get_db
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate, ProductOut
from app.core.security import get_current_user, require_manager_or_above

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=List[ProductOut])
def get_products(
    department_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    low_stock: bool = Query(False),
    expiring_soon: bool = Query(False),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    q = db.query(Product).filter(Product.active == True)

    if department_id:
        q = q.filter(Product.department_id == department_id)

    if search:
        q = q.filter(or_(
            Product.name.ilike(f"%{search}%"),
            Product.generic_name.ilike(f"%{search}%"),
            Product.barcode.ilike(f"%{search}%"),
        ))

    if low_stock:
        q = q.filter(Product.stock_qty <= Product.reorder_level)

    if expiring_soon:
        cutoff = datetime.utcnow() + timedelta(days=60)
        q = q.filter(Product.expiry_date <= cutoff, Product.expiry_date >= datetime.utcnow())

    products = q.order_by(Product.expiry_date.asc().nullslast(), Product.name).all()
    return products


@router.post("", response_model=ProductOut, status_code=201)
def create_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    _=Depends(require_manager_or_above),
):
    product = Product(**data.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


@router.patch("/{product_id}", response_model=ProductOut)
def update_product(
    product_id: str,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    _=Depends(require_manager_or_above),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product


@router.delete("/{product_id}")
def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    _=Depends(require_manager_or_above),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    product.active = False
    db.commit()
    return {"message": "Product deactivated"}
