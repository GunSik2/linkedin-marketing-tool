import os
import requests


LINKEDIN_API_BASE = "https://api.linkedin.com"
LINKEDIN_VERSION = "202601"


def _headers() -> dict:
    token = os.getenv("LINKEDIN_ORG_ACCESS_TOKEN", "")
    if not token:
        raise ValueError("LINKEDIN_ORG_ACCESS_TOKEN이 설정되지 않았습니다.")
    return {
        "Authorization": f"Bearer {token}",
        "LinkedIn-Version": LINKEDIN_VERSION,
        "X-Restli-Protocol-Version": "2.0.0",
        "Content-Type": "application/json",
    }


def publish_post(content: str) -> str:
    """LinkedIn 조직 페이지에 포스트를 즉시 발행하고 post ID를 반환한다."""
    org_urn = os.getenv("LINKEDIN_ORG_URN", "")
    if not org_urn:
        raise ValueError("LINKEDIN_ORG_URN이 설정되지 않았습니다.")

    payload = {
        "author": org_urn,
        "commentary": content,
        "visibility": "PUBLIC",
        "distribution": {
            "feedDistribution": "MAIN_FEED",
            "targetEntities": [],
            "thirdPartyDistributionChannels": [],
        },
        "lifecycleState": "PUBLISHED",
        "isReshareDisabledByAuthor": False,
    }

    resp = requests.post(
        f"{LINKEDIN_API_BASE}/rest/posts",
        headers=_headers(),
        json=payload,
        timeout=10,
    )

    if resp.status_code == 201:
        # 발행된 포스트 ID는 Location 헤더에 있음
        return resp.headers.get("x-restli-id", resp.headers.get("Location", "unknown"))

    raise RuntimeError(
        f"LinkedIn API 오류 {resp.status_code}: {resp.text[:300]}"
    )


def build_post_url(raw_post_id: str) -> str:
    """발행된 포스트의 공개 URL을 만든다.

    paasup-brain/scripts/linkedin_publish.py에서 실제로 검증되어 쓰이고 있는
    URL 조립 방식과 동일하다.
    """
    return f"https://www.linkedin.com/feed/update/{raw_post_id}/"
