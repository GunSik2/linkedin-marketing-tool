from fastapi import APIRouter
from pydantic import BaseModel

from ..services.settings import get_settings_row, upsert_linkedin_credentials

router = APIRouter()


class SettingsUpdate(BaseModel):
    access_token: str | None = None
    org_urn: str | None = None


class SettingsResponse(BaseModel):
    linkedin_org_urn: str | None
    has_access_token: bool
    access_token_preview: str | None


def _to_response(row) -> SettingsResponse:
    token = row.linkedin_org_access_token if row else None
    preview = f"****{token[-4:]}" if token and len(token) >= 4 else None
    return SettingsResponse(
        linkedin_org_urn=row.linkedin_org_urn if row else None,
        has_access_token=bool(token),
        access_token_preview=preview,
    )


@router.get("/settings", response_model=SettingsResponse)
def get_settings():
    return _to_response(get_settings_row())


@router.put("/settings", response_model=SettingsResponse)
def update_settings(body: SettingsUpdate):
    row = upsert_linkedin_credentials(body.access_token, body.org_urn)
    return _to_response(row)
