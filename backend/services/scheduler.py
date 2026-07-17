import logging
from datetime import datetime, timezone

from apscheduler.schedulers.background import BackgroundScheduler
from sqlalchemy.orm import Session

from ..database import SessionLocal
from ..models import Post
from .linkedin import publish_post, build_post_url

logger = logging.getLogger(__name__)
scheduler = BackgroundScheduler(timezone="UTC")


def _publish_due_posts():
    """1분마다 실행 — scheduled 상태이고 발행 시각이 지난 포스트를 LinkedIn에 발행한다."""
    db: Session = SessionLocal()
    try:
        now = datetime.now(timezone.utc).replace(tzinfo=None)
        due_posts = (
            db.query(Post)
            .filter(Post.status == "scheduled", Post.scheduled_at <= now)
            .all()
        )

        for post in due_posts:
            try:
                post_id = publish_post(post.content)
                post.status = "published"
                post.linkedin_post_id = post_id
                post.linkedin_post_url = build_post_url(post_id)
                post.published_at = datetime.utcnow()
                post.error_message = None
                logger.info(f"[Scheduler] 발행 완료 post.id={post.id} linkedin_id={post_id}")
            except Exception as e:
                post.status = "failed"
                post.error_message = str(e)
                post.failed_at = datetime.utcnow()
                logger.error(f"[Scheduler] 발행 실패 post.id={post.id}: {e}")

        if due_posts:
            db.commit()
    finally:
        db.close()


def start_scheduler():
    scheduler.add_job(_publish_due_posts, "interval", minutes=1, id="publish_due_posts")
    scheduler.start()
    logger.info("[Scheduler] 시작 — 1분 간격으로 예약 포스트 확인")


def stop_scheduler():
    scheduler.shutdown(wait=False)
