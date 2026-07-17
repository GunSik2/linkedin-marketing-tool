import os

from ..database import SessionLocal
from ..models import AppSettings


def get_linkedin_credentials() -> tuple[str, str]:
    """DB에 저장된 값을 우선 사용하고, 없으면 .env 값으로 폴백한다."""
    db = SessionLocal()
    try:
        row = db.query(AppSettings).first()
        token = (row.linkedin_org_access_token if row else None) or os.getenv(
            "LINKEDIN_ORG_ACCESS_TOKEN", ""
        )
        urn = (row.linkedin_org_urn if row else None) or os.getenv("LINKEDIN_ORG_URN", "")
        return token, urn
    finally:
        db.close()


def get_settings_row() -> AppSettings | None:
    db = SessionLocal()
    try:
        return db.query(AppSettings).first()
    finally:
        db.close()


def upsert_linkedin_credentials(access_token: str | None, org_urn: str | None) -> AppSettings:
    """access_token이 빈 값이면 기존 토큰을 유지한다. org_urn은 빈 문자열로도 명시적으로 지울 수 있다."""
    db = SessionLocal()
    try:
        row = db.query(AppSettings).first()
        if row is None:
            row = AppSettings(id=1)
            db.add(row)

        if access_token:
            row.linkedin_org_access_token = access_token
        if org_urn is not None:
            row.linkedin_org_urn = org_urn

        db.commit()
        db.refresh(row)
        return row
    finally:
        db.close()
