"""
Run with: python -m app.services.seed
"""
from app.db.database import SessionLocal, engine, Base
import app.models  # noqa
from app.models.department import Department, DepartmentType
from app.models.user import User, UserRole
from app.models.supplier import Supplier
from app.models.product import Product, UnitType
from app.models.restaurant import RestaurantTable, TableStatus
from app.core.security import hash_password


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        print("🌱 Seeding database...")

        # Departments
        departments = [
            {"id": "dept-medical", "name": "Main Medical Store", "type": DepartmentType.MEDICAL, "tax_rate": 17},
            {"id": "dept-utility", "name": "Grocery Store", "type": DepartmentType.UTILITY, "tax_rate": 17},
            {"id": "dept-restaurant", "name": "Restaurant", "type": DepartmentType.RESTAURANT, "tax_rate": 17},
        ]
        for d in departments:
            if not db.query(Department).filter(Department.id == d["id"]).first():
                db.add(Department(**d))
        db.flush()
        print("✓ Departments")

        # Admin user
        if not db.query(User).filter(User.email == "admin@billingpro.com").first():
            db.add(User(
                name="System Admin",
                email="admin@billingpro.com",
                password_hash=hash_password("admin123"),
                role=UserRole.ADMIN,
                active=True,
            ))

        # Cashier
        if not db.query(User).filter(User.email == "cashier@billingpro.com").first():
            db.add(User(
                name="Ali Raza",
                email="cashier@billingpro.com",
                password_hash=hash_password("cashier123"),
                role=UserRole.CASHIER,
                department_id="dept-medical",
                active=True,
            ))
        db.flush()
        print("✓ Users: admin@billingpro.com / admin123")

        # Supplier
        if not db.query(Supplier).filter(Supplier.id == "supplier-1").first():
            db.add(Supplier(
                id="supplier-1",
                name="MediCorp Pharma",
                phone="+92 21 1234567",
                email="orders@medicorp.pk",
                address="Karachi Industrial Area",
                department_id="dept-medical",
            ))
        db.flush()

        # Products
        products = [
            dict(id="prod-panadol", name="Panadol 500mg", generic_name="Paracetamol", category="Analgesics",
                 department_id="dept-medical", base_price=2.5, unit_type=UnitType.TABLET,
                 stock_qty=500, reorder_level=100, batch_number="B2024-001", cost_price=1.8,
                 supplier_id="supplier-1"),
            dict(id="prod-amoxicillin", name="Amoxicillin 500mg", generic_name="Amoxicillin", category="Antibiotics",
                 department_id="dept-medical", base_price=12, unit_type=UnitType.TABLET,
                 stock_qty=200, reorder_level=50, batch_number="B2024-002", cost_price=8.5,
                 requires_prescription=True, supplier_id="supplier-1"),
            dict(id="prod-basmati", name="Basmati Rice", category="Grains",
                 department_id="dept-utility", base_price=200, price_per_kg=200,
                 unit_type=UnitType.WEIGHT, stock_qty=100, reorder_level=20,
                 barcode="8901234567890", cost_price=160),
            dict(id="prod-milk", name="Fresh Milk", category="Dairy",
                 department_id="dept-utility", base_price=150, price_per_kg=150,
                 unit_type=UnitType.LITRE, stock_qty=50, reorder_level=10, cost_price=110),
            dict(id="prod-biryani", name="Chicken Biryani", category="Main Course",
                 department_id="dept-restaurant", base_price=450, unit_type=UnitType.PLATE,
                 stock_qty=999, reorder_level=0, cost_price=280),
            dict(id="prod-karahi", name="Chicken Karahi", category="Main Course",
                 department_id="dept-restaurant", base_price=850, unit_type=UnitType.PLATE,
                 stock_qty=999, reorder_level=0, cost_price=550),
        ]
        for p in products:
            if not db.query(Product).filter(Product.id == p["id"]).first():
                db.add(Product(**p))
        db.flush()
        print("✓ Products")

        # Restaurant tables
        for i in range(1, 21):
            tid = f"table-{i}"
            if not db.query(RestaurantTable).filter(RestaurantTable.id == tid).first():
                db.add(RestaurantTable(
                    id=tid,
                    table_number=i,
                    capacity=4 if i <= 10 else (6 if i <= 16 else 8),
                    status=TableStatus.FREE,
                    department_id="dept-restaurant",
                ))
        db.flush()
        print("✓ Restaurant tables (20)")

        db.commit()
        print("\n🎉 Seeding complete!")
        print("   Login: admin@billingpro.com / admin123")
        print("   Cashier: cashier@billingpro.com / cashier123")

    except Exception as e:
        db.rollback()
        print(f"❌ Error: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()
