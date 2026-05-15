from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.db.database import get_db
from app.models.stock_movement import StockMovement, MovementType
from app.models.product import Product
from app.core.security import get_current_user

router = APIRouter(prefix="/stock-movements", tags=["Stock"])


class StockAdjustRequest(BaseModel):
    product_id: str
    type: MovementType = MovementType.PURCHASE
    qty_change: float
    note: Optional[str] = None


@router.post("")
def create_stock_movement(
    data: StockAdjustRequest,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    product = db.query(Product).filter(Product.id == data.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    product.stock_qty += data.qty_change
    movement = StockMovement(**data.model_dump())
    db.add(movement)
    db.commit()
    return {"message": "Stock updated", "new_qty": product.stock_qty}
