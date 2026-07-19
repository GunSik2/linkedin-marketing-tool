import os

from authlib.integrations.starlette_client import OAuth
from fastapi import HTTPException, Request

oauth = OAuth()
oauth.register(
    name="google",
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_id=os.getenv("GOOGLE_CLIENT_ID"),
    client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
    client_kwargs={"scope": "openid email profile"},
)


def get_allowed_domain() -> str | None:
    domain = os.getenv("ALLOWED_GOOGLE_DOMAIN", "").strip()
    return domain or None


def check_domain_allowed(email: str) -> bool:
    allowed_domain = get_allowed_domain()
    if not allowed_domain:
        return True
    return email.lower().endswith(f"@{allowed_domain.lower()}")


def get_current_user(request: Request) -> dict:
    user = request.session.get("user")
    if not user:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")
    return user
