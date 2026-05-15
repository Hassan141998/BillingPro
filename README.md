# BillingPro — FastAPI + Next.js Multi-Department POS

A production-ready Point of Sale system with a **Python FastAPI backend** and **Next.js 14 frontend**.

## Architecture

```
┌─────────────────────┐         ┌──────────────────────┐
│  Next.js Frontend   │  HTTP   │   FastAPI Backend     │
│  (React + TypeScript│────────▶│   (Python 3.12)       │
│   Port: 3000)       │  JSON   │   Port: 8000          │
└─────────────────────┘         └──────────┬───────────┘
                                           │ SQLAlchemy
                                           ▼
                                ┌──────────────────────┐
                                │   Neon PostgreSQL     │
                                │   (Serverless DB)     │
                                └──────────────────────┘
```

## Python Backend Stack
- **FastAPI** — REST API framework
- **SQLAlchemy 2.0** — ORM (database models)
- **Alembic** — database migrations
- **Pydantic v2** — request/response validation
- **python-jose** — JWT authentication
- **passlib[bcrypt]** — password hashing
- **ReportLab** — PDF receipt generation
- **openpyxl** — Excel export

## Frontend Stack
- **Next.js 14** — React framework
- **TypeScript** — type safety
- **Tailwind CSS** — styling
- **Recharts** — charts and graphs
- **SheetJS** — Excel export

---

## Quick Start

### Prerequisites
- Python 3.12+
- Node.js 20+
- Neon account (free at neon.tech)

---

### 1. Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your Neon DATABASE_URL + SECRET_KEY
```

**Edit `backend/.env`:**
```env
DATABASE_URL=postgresql://user:pass@ep-xxx.us-east-1.aws.neon.tech/billing_pos
SECRET_KEY=your-random-32-char-secret-here
ALLOWED_ORIGINS=http://localhost:3000
DEBUG=True
```

```bash
# Create tables and seed data
python -m app.services.seed

# Start the API server
uvicorn app.main:app --reload --port 8000
```

API docs available at: **http://localhost:8000/api/docs**

---

### 2. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# .env.local already has: NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Start frontend
npm run dev
```

Open **http://localhost:3000**

---

### 3. Default Login Credentials

| Email | Password | Role |
|-------|----------|------|
| admin@billingpro.com | admin123 | Admin |
| cashier@billingpro.com | cashier123 | Cashier |

---

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |

### Departments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/departments` | List all departments |
| POST | `/api/departments` | Create department (Admin) |
| PATCH | `/api/departments/{id}` | Update name/type/tax/active |
| DELETE | `/api/departments/{id}` | Delete (or deactivate) |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List with filters |
| POST | `/api/products` | Create product |
| PATCH | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Soft delete |

### POS / Sales
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/pos` | Process sale (invoice + stock deduction) |

### Invoices
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/invoices` | List with filters + pagination |
| GET | `/api/invoices/{id}` | Get invoice detail |
| PATCH | `/api/invoices/{id}/cancel` | Cancel + restore stock |

### Customers, Suppliers, Expenses
Standard CRUD at `/api/customers`, `/api/suppliers`, `/api/expenses`

### Reports
| Endpoint | Description |
|----------|-------------|
| GET `/api/reports/summary` | Revenue, transactions, avg bill |
| GET `/api/reports/by-department` | Revenue per department |
| GET `/api/reports/top-products` | Top 20 products |
| GET `/api/reports/tax` | GST collected |
| GET `/api/reports/cashier` | Per-cashier performance |
| GET `/api/reports/pnl` | Profit & Loss |

### Restaurant
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/restaurant/tables` | Get table map |
| GET | `/api/restaurant/kitchen` | Kitchen display orders |
| POST | `/api/restaurant/open-order` | Open table order |
| PATCH | `/api/restaurant/order-status` | Update order status |

### Receipt PDF
| GET | `/api/receipt/{invoice_id}` | Download PDF receipt |

---

## Deployment

### Backend → Railway / Render / Any Python host

```bash
# Set environment variables in your hosting platform:
DATABASE_URL=your-neon-url
SECRET_KEY=your-secret
ALLOWED_ORIGINS=https://your-frontend.vercel.app
DEBUG=False
```

### Frontend → Vercel

```bash
# Set environment variable in Vercel:
NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api
```

### Docker (Local)

```bash
# From project root
cp backend/.env.example backend/.env   # Fill in DATABASE_URL
docker-compose up --build
```

---

## Role Permissions

| Page | ADMIN | MANAGER | CASHIER | VIEWER |
|------|-------|---------|---------|--------|
| Dashboard | ✓ | ✓ | ✓ | ✓ |
| POS Terminal | ✓ | ✓ | ✓ | ✗ |
| Inventory | ✓ | ✓ | ✗ | ✗ |
| Invoices | ✓ | ✓ | ✗ | ✗ |
| Customers | ✓ | ✓ | ✗ | ✗ |
| Reports | ✓ | ✓ | ✗ | ✓ |
| Restaurant | ✓ | ✓ | ✓ | ✗ |
| Suppliers | ✓ | ✓ | ✗ | ✗ |
| Expenses | ✓ | ✓ | ✗ | ✗ |
| Settings | ✓ | ✗ | ✗ | ✗ |

---

## Folder Structure

```
billing-pos-fastapi/
├── backend/
│   ├── app/
│   │   ├── api/routes/         # All FastAPI route handlers
│   │   │   ├── auth.py         # Login / JWT
│   │   │   ├── departments.py  # CRUD + delete dept
│   │   │   ├── products.py     # Inventory
│   │   │   ├── pos.py          # Core billing logic
│   │   │   ├── invoices.py     # Invoice list + cancel
│   │   │   ├── customers.py
│   │   │   ├── suppliers.py
│   │   │   ├── expenses.py
│   │   │   ├── users.py
│   │   │   ├── reports.py      # 6 report types
│   │   │   ├── restaurant.py   # Tables + kitchen
│   │   │   ├── receipt.py      # PDF generation (ReportLab)
│   │   │   └── stock.py        # Stock adjustments
│   │   ├── core/
│   │   │   ├── config.py       # Settings (pydantic-settings)
│   │   │   └── security.py     # JWT + bcrypt + role guards
│   │   ├── db/database.py      # SQLAlchemy engine
│   │   ├── models/             # SQLAlchemy ORM models
│   │   ├── schemas/            # Pydantic request/response schemas
│   │   ├── services/seed.py    # Database seeder
│   │   └── main.py             # FastAPI app entry point
│   ├── alembic/                # Database migrations
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── login/          # Login page
│   │   │   └── dashboard/      # All protected pages
│   │   ├── components/         # Reusable UI components
│   │   ├── lib/
│   │   │   ├── api.ts          # API client (calls FastAPI)
│   │   │   ├── auth-context.tsx # React auth state
│   │   │   └── utils.ts
│   │   └── types/index.ts
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
│
├── docker-compose.yml
└── README.md
```
