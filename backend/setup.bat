@echo off
echo === BillingPro Backend Windows Setup ===
echo.

echo [1/4] Creating virtual environment...
python -m venv .venv

echo [2/4] Activating and installing requirements...
call .venv\Scripts\activate.bat

echo [3/4] Upgrading pip...
python -m pip install --upgrade pip --quiet

echo [4/4] Installing requirements...
pip install -r requirements.txt

echo.
if not exist ".env" (
    copy .env.example .env
    echo .env file created from .env.example
    echo IMPORTANT: Edit .env and add your DATABASE_URL and SECRET_KEY
) else (
    echo .env already exists
)

echo.
echo === Setup Complete! ===
echo.
echo Next steps:
echo   1. Edit .env with your Neon DATABASE_URL
echo   2. Run: python -m app.services.seed
echo   3. Run: uvicorn app.main:app --reload --port 8000
echo.
pause
