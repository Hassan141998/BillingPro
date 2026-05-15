from fastapi import APIRouter
from app.api.routes import auth, departments, products, pos, invoices, customers, suppliers, expenses, users, reports, restaurant, receipt, stock

api_router = APIRouter(prefix="/api")

api_router.include_router(auth.router)
api_router.include_router(departments.router)
api_router.include_router(products.router)
api_router.include_router(pos.router)
api_router.include_router(invoices.router)
api_router.include_router(customers.router)
api_router.include_router(suppliers.router)
api_router.include_router(expenses.router)
api_router.include_router(users.router)
api_router.include_router(reports.router)
api_router.include_router(restaurant.router)
api_router.include_router(receipt.router)
api_router.include_router(stock.router)
