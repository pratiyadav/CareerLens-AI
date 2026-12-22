"""Generate a local Docker database password once, preserving existing settings."""

import secrets
from pathlib import Path

env = Path(__file__).resolve().with_name(".env")
if not env.exists():
    env.write_bytes(env.with_name(".env.example").read_bytes())
if not any(
    line.strip().startswith("POSTGRES_PASSWORD=")
    for line in env.read_text(encoding="utf-8-sig").splitlines()
):
    with env.open("a", encoding="utf-8") as f:
        f.write("\nPOSTGRES_PASSWORD=" + secrets.token_hex(24) + "\n")
print("Docker settings ready. Keep .env private.")
