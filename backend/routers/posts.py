from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, field_validator
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Post

router = APIRouter()


# ── 스키마 ────────────────────────────────────────────────────────────────────

class PostCreate(BaseModel):
    content: str
    scheduled_at: datetime

    @field_validator("content")
    @classmethod
    def content_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("내용을 입력해주세요.")
        if len(v) > 3000:
            raise ValueError("LinkedIn 포스트는 3,000자를 초과할 수 없습니다.")
        return v

    @field_validator("scheduled_at")
    @classmethod
    def scheduled_at_future(cls, v: datetime) -> datetime:
        if v.tzinfo is not None:
            v = v.replace(tzinfo=None)
        if v <= datetime.utcnow():
            raise ValueError("발행 시각은 현재 시각 이후여야 합니다.")
        return v


class PostResponse(BaseModel):
    id: int
    content: str
    scheduled_at: datetime
    status: str
    linkedin_post_id: str | None
    error_message: str | None
    created_at: datetime
    published_at: datetime | None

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
