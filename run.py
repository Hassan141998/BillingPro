"""
BillingPro - One-Click Start
Run this from PyCharm green button OR: python run.py

  Frontend:  http://localhost:3000
  API Docs:  http://localhost:8000/api/docs
  Login:     admin@billingpro.com / admin123
"""

import subprocess, sys, os, time, webbrowser, threading

ROOT         = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR  = os.path.join(ROOT, "backend")
FRONTEND_DIR = os.path.join(ROOT, "frontend")


def find_python():
    """Find Python that has uvicorn installed."""
    candidates = [
        os.path.join(BACKEND_DIR, "venv",  "Scripts", "python.exe"),
        os.path.join(BACKEND_DIR, ".venv", "Scripts", "python.exe"),
        os.path.join(ROOT,        ".venv", "Scripts", "python.exe"),
        os.path.join(ROOT,        "venv",  "Scripts", "python.exe"),
        sys.executable,
    ]
    for p in candidates:
        if not os.path.exists(p):
            continue
        r = subprocess.run([p, "-c", "import uvicorn"], capture_output=True)
        if r.returncode == 0:
            print(f"  ✅ Python  : {p}")
            return p
        else:
            print(f"  ⚠️  Skip    : {p}  (no uvicorn)")
    return None


def load_env():
    env = os.environ.copy()
    env_path = os.path.join(BACKEND_DIR, ".env")
    if os.path.exists(env_path):
        print(f"  ✅ .env    : {env_path}")
        with open(env_path) as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, _, v = line.partition("=")
                    env[k.strip()] = v.strip()
    else:
        print(f"  ❌ .env NOT found at {env_path}")
        print("     Create backend/.env — see .env.example")
    return env


def kill_port(port):
    try:
        r = subprocess.run(f"netstat -ano | findstr :{port}",
                           shell=True, capture_output=True, text=True)
        killed = set()
        for line in r.stdout.strip().split("\n"):
            if f":{port}" in line and "LISTENING" in line:
                pid = line.strip().split()[-1]
                if pid not in killed:
                    subprocess.run(f"taskkill /PID {pid} /F",
                                   shell=True, capture_output=True)
                    killed.add(pid)
                    print(f"  Killed PID {pid} on :{port}")
    except Exception:
        pass


def run_backend(python):
    env = load_env()
    cmd = [python, "-m", "uvicorn", "app.main:app",
           "--reload", "--port", "8000", "--host", "127.0.0.1"]
    print(f"\n[BACKEND] Starting...")
    proc = subprocess.Popen(cmd, cwd=BACKEND_DIR, env=env,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                            text=True, bufsize=1)
    for line in iter(proc.stdout.readline, ""):
        line = line.rstrip()
        if line and any(x in line for x in [
            "✅","Application startup","Uvicorn running","ERROR","error","8000"
        ]):
            print(f"[BACKEND] {line}")
    proc.wait()


def run_frontend():
    if not os.path.exists(os.path.join(FRONTEND_DIR, "node_modules")):
        print("[FRONTEND] Running npm install...")
        subprocess.run("npm install", cwd=FRONTEND_DIR, shell=True)
    print("[FRONTEND] Starting Next.js...")
    proc = subprocess.Popen("npm run dev", cwd=FRONTEND_DIR,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                            text=True, bufsize=1, shell=True)
    for line in iter(proc.stdout.readline, ""):
        line = line.rstrip()
        if line and any(x in line for x in [
            "Ready","ready","Error","error","3000","compiled","Compiled","Local"
        ]):
            print(f"[FRONTEND] {line}")
    proc.wait()


def open_browser():
    time.sleep(9)
    print("\n🌐 Opening http://localhost:3000 ...")
    webbrowser.open("http://localhost:3000")


def main():
    print("=" * 55)
    print("  🏪  BillingPro POS System")
    print("=" * 55)
    print("  Frontend : http://localhost:3000")
    print("  API Docs : http://localhost:8000/api/docs")
    print("  Login    : admin@billingpro.com / admin123")
    print("=" * 55)

    # Find Python
    print("\n🔍 Finding Python with uvicorn...")
    python = find_python()
    if not python:
        print("\n❌ uvicorn not found in any venv!")
        print("\nFix — open PowerShell and run:")
        print(f'  cd "{BACKEND_DIR}"')
        print("  venv\\Scripts\\activate.bat")
        print("  pip install -r requirements.txt")
        input("\nPress Enter to exit...")
        return

    # Kill old processes
    print("\n🔴 Clearing ports 3000 and 8000...")
    kill_port(3000)
    kill_port(8000)
    time.sleep(1)

    # Start threads
    t1 = threading.Thread(target=run_backend,  args=(python,), daemon=True)
    t2 = threading.Thread(target=run_frontend, daemon=True)
    t3 = threading.Thread(target=open_browser, daemon=True)

    t1.start()
    time.sleep(3)   # give backend a head start
    t2.start()
    t3.start()

    print("\n✅ Servers starting — browser opens in ~9 seconds")
    print("   Press Ctrl+C to stop\n")

    try:
        t1.join()
        t2.join()
    except KeyboardInterrupt:
        print("\n🛑 Stopping...")
        kill_port(3000)
        kill_port(8000)
        print("✅ Done. Goodbye!")


if __name__ == "__main__":
    main()