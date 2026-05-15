from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.db.database import get_db
from app.models.restaurant import RestaurantTable, RestaurantOrder, TableStatus, OrderStatus
from app.schemas.restaurant import OpenOrderRequest, UpdateOrderStatusRequest
from app.core.security import get_current_user

router = APIRouter(prefix="/restaurant", tags=["Restaurant"])


@router.get("/tables")
def get_tables(
    department_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    q = db.query(RestaurantTable)
    if department_id:
        q = q.filter(RestaurantTable.department_id == department_id)
    tables = q.order_by(RestaurantTable.table_number).all()
    result = []
    for t in tables:
        active_order = (
            db.query(RestaurantOrder)
            .filter(RestaurantOrder.table_id == t.id, RestaurantOrder.status != OrderStatus.BILLED)
            .order_by(RestaurantOrder.created_at.desc())
            .first()
        )
        result.append({
            "id": t.id,
            "table_number": t.table_number,
            "capacity": t.capacity,
            "status": t.status.value,
            "department_id": t.department_id,
            "active_order": {
                "id": active_order.id,
                "status": active_order.status.value,
                "created_at": active_order.created_at.isoformat(),
            } if active_order else None,
        })
    return result


@router.get("/kitchen")
def get_kitchen_orders(db: Session = Depends(get_db), _=Depends(get_current_user)):
    orders = (
        db.query(RestaurantOrder)
        .filter(RestaurantOrder.status.in_([OrderStatus.KITCHEN, OrderStatus.READY]))
        .order_by(RestaurantOrder.created_at)
        .all()
    )
    result = []
    for o in orders:
        items = []
        if o.invoice:
            items = [{"product_name": i.product_name, "qty": i.qty, "unit_label": i.unit_label} for i in o.invoice.items]
        result.append({
            "id": o.id,
            "status": o.status.value,
            "created_at": o.created_at.isoformat(),
            "table": {"table_number": o.table.table_number} if o.table else None,
            "invoice_items": items,
        })
    return result


@router.post("/open-order")
def open_order(data: OpenOrderRequest, db: Session = Depends(get_db), _=Depends(get_current_user)):
    table = db.query(RestaurantTable).filter(RestaurantTable.id == data.table_id).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
    order = RestaurantOrder(table_id=data.table_id, status=OrderStatus.OPEN)
    db.add(order)
    table.status = TableStatus.OCCUPIED
    db.commit()
    db.refresh(order)
    return {"id": order.id, "status": order.status.value}


@router.patch("/order-status")
def update_order_status(
    data: UpdateOrderStatusRequest,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),
):
    order = db.query(RestaurantOrder).filter(RestaurantOrder.id == data.order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.status = data.status
    if data.status == OrderStatus.BILLED:
        table = db.query(RestaurantTable).filter(RestaurantTable.id == order.table_id).first()
        if table:
            table.status = TableStatus.FREE
    db.commit()
    return {"id": order.id, "status": order.status.value}
