"""Local launcher. Only the Python standard library is needed to bootstrap."""

import os, sys, subprocess, venv, webbrowser, threading, socket, time
from pathlib import Path
from urllib.request import urlopen

root = Path(__file__).resolve().parent
os.chdir(root)
env = root / ".venv"
python = env / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
if not (3, 11) <= sys.version_info[:2] <= (3, 13):
    sys.exit("Use Python 3.11, 3.12 or 3.13. On Windows run py -3.13 start.py")
if not python.exists():
    print("Creating a private Python environment...", flush=True)
    venv.create(env, with_pip=True)
stamp = env / "installed.txt"
req = Path("requirements.txt").read_bytes()
if not stamp.exists() or stamp.read_bytes() != req:
    subprocess.check_call(
        [str(python), "-m", "pip", "install", "-r", "requirements.txt"]
    )
    stamp.write_bytes(req)
if not Path(".env").exists():
    Path(".env").write_bytes(Path(".env.example").read_bytes())
port = int(os.getenv("PORT", "8012"))
with socket.socket() as sock:
    try:
        sock.bind(("127.0.0.1", port))
    except OSError:
        sys.exit(
            f"Port {port} is busy. In PowerShell run $env:PORT='8013' and restart."
        )
url = f"http://127.0.0.1:{port}"


def open_browser():
    for _ in range(100):
        try:
            with urlopen(url + "/api/health", timeout=2) as response:
                if response.status == 200:
                    webbrowser.open(url)
                    return
        except OSError:
            time.sleep(0.4)


print("CareerLens AI |", url, "| Ctrl+C to stop", flush=True)
threading.Thread(target=open_browser, daemon=True).start()
try:
    sys.exit(
        subprocess.call(
            [
                str(python),
                "-m",
                "uvicorn",
                "app:app",
                "--host",
                "127.0.0.1",
                "--port",
                str(port),
            ]
        )
    )
except KeyboardInterrupt:
    pass
