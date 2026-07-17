from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, field_validator
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Post

router = APIRouter()


# ── 공용 검증 로직 ────────────────────────────────────────────────────────────

def _validate_content(v: str) -> str:
    if not v.strip():
        raise ValueError("내용을 입력해주세요.")
    if len(v) > 3000:
        raise ValueError("LinkedIn 포스트는 3,000자를 초과할 수 없습니다.")
    return v


def _validate_scheduled_at(v: datetime) -> datetime:
    if v.tzinfo is not None:
        v = v.replace(tzinfo=None)
    if v <= datetime.utcnow():
        raise ValueError("발행 시각은 현재 시각 이후여야 합니다.")
    return v


# ── 스키마 ────────────────────────────────────────────────────────────────────

class PostCreate(BaseModel):
    content: str
    scheduled_at: datetime

    @field_validator("content")
    @classmethod
    def content_not_empty(cls, v: str) -> str:
        return _validate_content(v)

    @field_validator("scheduled_at")
    @classmethod
    def scheduled_at_future(cls, v: datetime) -> datetime:
        return _validate_scheduled_at(v)


class PostUpdate(BaseModel):
    content: str | None = None
    scheduled_at: datetime | None = None

    @field_validator("content")
    @classmethod
    def content_not_empty(cls, v: str | None) -> str | None:
        return _validate_content(v) if v is not None else v

    @field_validator("scheduled_at")
    @classmethod
    def scheduled_at_future(cls, v: datetime | None) -> datetime | None:
        return _validate_scheduled_at(v) if v is not None else v


class PostResponse(BaseModel):
    id: int
    content: str
    scheduled_at: datetime
    status: str
    linkedin_post_id: str | None
    linkedin_post_url: str | None
    error_message: str | None
    created_at: datetime
    published_at: datetime | None
    failed_at: datetime | None

    model_config = {"from_attributes": True}


# ── 엔드포인트 ────────────────────────────────────────────────────────────────

@router.post("/posts", response_model=PostResponse, status_code=201)
def create_post(body: PostCreate, db: Session = Depends(get_db)):
    """포스트 예약 등록"""
    post = Post(content=body.content, scheduled_at=body.scheduled_at)
    db.add(post)
    db.commit()
    db.refresh(post)
    return post


@router.get("/posts", response_model=list[PostResponse])
def list_posts(db: Session = Depends(get_db)):
    """전체 포스트 목록 (최신순)"""
    return db.query(Post).order_by(Post.scheduled_at.desc()).all()


@router.get("/posts/{post_id}", response_model=PostResponse)
def get_post(post_id: int, db: Session = Depends(get_db)):
    """단건 조회 (수정 페이지 로드용)"""
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="포스트를 찾을 수 없습니다.")
    return post


@router.patch("/posts/{post_id}", response_model=PostResponse)
def update_post(post_id: int, body: PostUpdate, db: Session = Depends(get_db)):
    """포스트 수정 (published 상태는 불가). cancelled/failed 상태를 수정하면 scheduled로 재예약된다."""
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="포스트를 찾을 수 없습니다.")
    if post.status == "published":
        raise HTTPException(status_code=400, detail="발행된 포스트는 수정할 수 없습니다.")

    if body.content is not None:
        post.content = body.content
    if body.scheduled_at is not None:
        post.scheduled_at = body.scheduled_at

    if post.status in ("cancelled", "failed"):
        post.status = "scheduled"
        post.error_message = None
        post.failed_at = None

    db.commit()
    db.refresh(post)
    return post


@router.delete("/posts/{post_id}", status_code=204)
def cancel_post(post_id: int, db: Session = Depends(get_db)):
    """예약 취소 (scheduled 상태만 가능)"""
    post = db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="포스트를 찾을 수 없습니다.")
    if post.status != "scheduled":
        raise HTTPException(
            status_code=400,
            detail=f"scheduled 상태인 포스트만 취소할 수 있습니다. (현재: {post.status})"
        )
    post.status = "cancelled"
    db.commit()
