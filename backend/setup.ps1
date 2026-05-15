# Windows PowerShell Setup Script for BillingPro Backend
# Run this from: E:\pycharm\Billing pos fastapi\backend\

Write-Host "=== BillingPro Backend Windows Setup ===" -ForegroundColor Cyan

# Step 1: Create virtual environment
Write-Host "`n[1/5] Creating virtual environment..." -ForegroundColor Yellow
python -m venv .venv

# Step 2: Activate it
Write-Host "[2/5] Activating virtual environment..." -ForegroundColor Yellow
& .\.venv\Scripts\Activate.ps1

# Step 3: Upgrade pip
Write-Host "[3/5] Upgrading pip..." -ForegroundColor Yellow
python -m pip install --upgrade pip

# Step 4: Install requirements
Write-Host "[4/5] Installing requirements..." -ForegroundColor Yellow
pip install -r requirements.txt

# Step 5: Copy env file
Write-Host "[5/5] Creating .env file..." -ForegroundColor Yellow
if (!(Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host ".env created! Please edit it with your DATABASE_URL and SECRET_KEY" -ForegroundColor Green
} else {
    Write-Host ".env already exists, skipping..." -ForegroundColor Gray
}

Write-Host "`n=== Setup Complete! ===" -ForegroundColor Cyan
Write-Host "Next steps:" -ForegroundColor White
Write-Host "  1. Edit .env with your Neon DATABASE_URL" -ForegroundColor White
Write-Host "  2. Run: python -m app.services.seed" -ForegroundColor White
Write-Host "  3. Run: uvicorn app.main:app --reload --port 8000" -ForegroundColor White
