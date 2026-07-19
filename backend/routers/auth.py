from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse

from ..services.auth import check_domain_allowed, get_allowed_domain, get_current_user, oauth

router = APIRouter(prefix="/auth")

FRONTEND_URL = "http://localhost:5173/"


@router.get("/login")
async def login(request: Request):
    redirect_uri = request.url_for("auth_callback")
    allowed_domain = get_allowed_domain()
    extra = {"hd": allowed_domain} if allowed_domain else {}
    return await oauth.google.authorize_redirect(request, redirect_uri, **extra)


@router.get("/callback", name="auth_callback")
async def auth_callback(request: Request):
    token = await oauth.google.authorize_access_token(request)
    userinfo = token.get("userinfo")
    if not userinfo or not userinfo.get("email"):
        raise HTTPException(status_code=400, detail="Google 계정 정보를 가져오지 못했습니다.")

    email = userinfo["email"]
    if not userinfo.get("email_verified"):
        raise HTTPException(status_code=403, detail="검증되지 않은 이메일입니다.")
    if not check_domain_allowed(email):
        raise HTTPException(status_code=403, detail=f"허용되지 않은 도메인입니다: {email}")

    request.session["user"] = {
        "email": email,
        "name": userinfo.get("name"),
        "picture": userinfo.get("picture"),
    }
    return RedirectResponse(url=FRONTEND_URL)


@router.post("/logout")
def logout(request: Request):
    request.session.clear()
    return {"status": "ok"}


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return user
