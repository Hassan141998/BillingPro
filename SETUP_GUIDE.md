# BillingPro — Complete Setup Guide
# Windows + GitHub + Neon DB + Railway (Backend) + Vercel (Frontend)

---

## ✅ PART 1 — LOCAL SETUP ON WINDOWS

### Prerequisites — Install These First

1. **Python 3.12** → https://www.python.org/downloads/
   - ✅ Check "Add Python to PATH" during install

2. **Node.js 20** → https://nodejs.org/en/download
   - Download the LTS Windows Installer (.msi)

3. **Git** → https://git-scm.com/download/win
   - Use all default options during install

4. **VS Code** (recommended) → https://code.visualstudio.com/

---

### Step 1 — Extract the ZIP

Extract `billing-fastapi-clean.zip` to:
```
E:\pycharm\Billing pos fastapi\
```

Your folder structure should look like:
```
E:\pycharm\Billing pos fastapi\
  ├── backend\
  │   ├── app\
  │   ├── requirements.txt
  │   ├── setup.bat          ← double-click this!
  │   └── .env.example
  ├── frontend\
  │   ├── src\
  │   └── package.json
  ├── docker-compose.yml
  └── README.md
```

---

### Step 2 — Setup Neon Database (Free)

1. Go to **https://neon.tech** and click "Sign Up" (free)
2. Create a new project → name it `billing-pos`
3. Choose region closest to you
4. After creation, click **"Connection Details"**
5. Select **"Pooled connection"** from the dropdown
6. Copy the connection string — it looks like:
   ```
   postgresql://neondb_owner:AbCdEf123@ep-cool-sun-123456.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```
7. **Save this string** — you'll need it in the next step

---

### Step 3 — Setup Backend (Windows CMD or PowerShell)

Open **Command Prompt** (NOT PowerShell) in the backend folder:

```
Press Win + R → type cmd → press Enter
cd E:\pycharm\Billing pos fastapi\backend
```

**Option A: Double-click `setup.bat`** (easiest)

OR **Option B: Run manually in CMD:**

```cmd
cd E:\pycharm\Billing pos fastapi\backend

python -m venv .venv

.venv\Scripts\activate.bat

python -m pip install --upgrade pip

pip install -r requirements.txt
```

---

### Step 4 — Configure the .env File

In the `backend` folder, create a file called `.env` (copy from `.env.example`):

**In CMD:**
```cmd
copy .env.example .env
```

**Then open `.env` in Notepad and fill it in:**
```
notepad .env
```

Replace the contents with:
```env
DATABASE_URL=postgresql://neondb_owner:YOUR_PASSWORD@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
SECRET_KEY=myrandomsecretkey12345678901234567890abcdef
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=480
APP_NAME=BillingPro
DEBUG=True
ALLOWED_ORIGINS=http://localhost:3000
```

> **Replace** `DATABASE_URL` with your actual Neon connection string from Step 2
> **Replace** `SECRET_KEY` with any random 32+ character string

---

### Step 5 — Create Database Tables and Seed Data

With your `.venv` still active in CMD:

```cmd
cd E:\pycharm\Billing pos fastapi\backend

.venv\Scripts\activate.bat

python -m app.services.seed
```

You should see:
```
🌱 Seeding database...
✓ Departments
✓ Users: admin@billingpro.com / admin123
✓ Products
✓ Restaurant tables (20)
🎉 Seeding complete!
```

---

### Step 6 — Start Backend Server

```cmd
uvicorn app.main:app --reload --port 8000
```

Open your browser: **http://localhost:8000/api/docs**
You should see the FastAPI Swagger UI with all endpoints.

---

### Step 7 — Setup Frontend

Open a **new CMD window**:

```cmd
cd E:\pycharm\Billing pos fastapi\frontend

copy .env.example .env.local

npm install

npm run dev
```

Open: **http://localhost:3000**

Login with: `admin@billingpro.com` / `admin123`

---

## ✅ PART 2 — PUSH TO GITHUB

### Step 1 — Create GitHub Account

Go to **https://github.com** → Sign up (free)

---

### Step 2 — Create New Repository

1. Click **"New"** (green button) or go to https://github.com/new
2. Repository name: `billing-pos-fastapi`
3. Set to **Private** (recommended) or Public
4. **Do NOT** check "Add README" or "Add .gitignore"
5. Click **"Create repository"**

---

### Step 3 — Push Your Code

In CMD from the project root folder:

```cmd
cd E:\pycharm\Billing pos fastapi

git init

git add .

git commit -m "Initial commit - BillingPro FastAPI + Next.js"

git branch -M main

git remote add origin https://github.com/YOUR_USERNAME/billing-pos-fastapi.git

git push -u origin main
```

> Replace `YOUR_USERNAME` with your GitHub username

When prompted:
- Username: your GitHub username
- Password: use a **Personal Access Token** (not your password)
  - Go to: https://github.com/settings/tokens → Generate new token (classic)
  - Check: `repo` scope
  - Copy and paste as password

---

## ✅ PART 3 — DEPLOY BACKEND TO RAILWAY

Railway hosts Python apps for free (500 hours/month free tier).

### Step 1 — Sign Up for Railway

Go to **https://railway.app** → "Login with GitHub"

---

### Step 2 — Create New Project

1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Select your `billing-pos-fastapi` repository
4. Click **"Add variables"** before deploying

---

### Step 3 — Set Environment Variables in Railway

Click your service → **"Variables"** tab → Add these one by one:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Neon connection string |
| `SECRET_KEY` | Your random 32+ char secret |
| `ALGORITHM` | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `480` |
| `APP_NAME` | `BillingPro` |
| `DEBUG` | `False` |
| `ALLOWED_ORIGINS` | `https://your-app.vercel.app` (update after Vercel deploy) |

---

### Step 4 — Set Root Directory

In Railway → Your Service → **Settings** → **Root Directory**:
```
backend
```

This tells Railway to look inside the `backend` folder.

---

### Step 5 — Deploy

Click **"Deploy"** — Railway will:
1. Detect Python from `requirements.txt`
2. Install dependencies
3. Run `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

After deploy, click **"Generate Domain"** → you get a URL like:
```
https://billing-pos-fastapi-production.up.railway.app
```

**Test it:** Open `https://YOUR-RAILWAY-URL.up.railway.app/api/health`
You should see: `{"status": "ok", "app": "BillingPro"}`

---

### Step 6 — Seed the Database on Railway

In Railway → Your Service → **"New"** → **"Run Command"**:
```
python -m app.services.seed
```

---

## ✅ PART 4 — DEPLOY FRONTEND TO VERCEL

### Step 1 — Sign Up for Vercel

Go to **https://vercel.com** → "Continue with GitHub"

---

### Step 2 — Import Project

1. Click **"Add New..."** → **"Project"**
2. Find your `billing-pos-fastapi` repository → **"Import"**

---

### Step 3 — Configure Build Settings

In the import screen:

| Setting | Value |
|---------|-------|
| **Framework Preset** | Next.js |
| **Root Directory** | `frontend` ← IMPORTANT |
| **Build Command** | `npm run build` |
| **Output Directory** | `.next` |

Click **"Edit"** next to Root Directory and type `frontend`.

---

### Step 4 — Add Environment Variables

Still on the same import screen, scroll to **"Environment Variables"**:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_API_URL` | `https://YOUR-RAILWAY-URL.up.railway.app/api` |

---

### Step 5 — Deploy

Click **"Deploy"** → wait ~2 minutes.

You get a URL like:
```
https://billing-pos-fastapi.vercel.app
```

---

### Step 6 — Update Railway CORS

Go back to Railway → Variables → update:
```
ALLOWED_ORIGINS=https://billing-pos-fastapi.vercel.app
```

Click **"Redeploy"** in Railway.

---

## ✅ PART 5 — FINAL VERIFICATION

Test everything works end-to-end:

1. Open your Vercel URL: `https://billing-pos-fastapi.vercel.app`
2. Login: `admin@billingpro.com` / `admin123`
3. Go to **Settings** → should load departments
4. Go to **POS** → search for "Panadol" → should find it
5. Add to cart → process payment → print receipt PDF

---

## 🔧 TROUBLESHOOTING

### "No such file or directory: requirements.txt"
You ran pip from the wrong folder. Always `cd backend` first:
```cmd
cd E:\pycharm\Billing pos fastapi\backend
pip install -r requirements.txt
```

### "'source' is not recognized"
`source` is a Linux/Mac command. On Windows use:
```cmd
.venv\Scripts\activate.bat
```

### "cp cannot find .env.example"
Use Windows `copy` instead of `cp`:
```cmd
copy .env.example .env
```

### "psycopg2 DLL load failed" on Windows
Install the binary version:
```cmd
pip uninstall psycopg2
pip install psycopg2-binary
```

### Database connection error
- Make sure your Neon DATABASE_URL has `?sslmode=require` at the end
- Check you copied the **Pooled connection** string from Neon

### CORS error in browser
- Make sure `ALLOWED_ORIGINS` in your `.env` matches exactly where frontend runs
- Local: `http://localhost:3000`
- Production: `https://your-app.vercel.app`

### Vercel build fails
- Make sure **Root Directory** is set to `frontend` in Vercel settings
- Check `NEXT_PUBLIC_API_URL` environment variable is set

---

## 📋 QUICK REFERENCE

### Local Development
```cmd
# Terminal 1 - Backend
cd E:\pycharm\Billing pos fastapi\backend
.venv\Scripts\activate.bat
uvicorn app.main:app --reload --port 8000

# Terminal 2 - Frontend  
cd E:\pycharm\Billing pos fastapi\frontend
npm run dev
```

### Default Login
- Admin: `admin@billingpro.com` / `admin123`
- Cashier: `cashier@billingpro.com` / `cashier123`

### API Documentation
- Local: http://localhost:8000/api/docs
- Production: https://YOUR-RAILWAY-URL.up.railway.app/api/docs

### Useful Links
- Neon Dashboard: https://console.neon.tech
- Railway Dashboard: https://railway.app/dashboard
- Vercel Dashboard: https://vercel.com/dashboard
- GitHub Repo: https://github.com/YOUR_USERNAME/billing-pos-fastapi
