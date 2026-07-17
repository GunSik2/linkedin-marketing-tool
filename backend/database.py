from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, DeclarativeBase

DATABASE_URL = "sqlite:///./posts.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def run_migrations():
    """Base.metadata.create_all()은 기존 테이블에 컬럼을 추가하지 않으므로,
    누락된 컬럼을 직접 확인하고 추가한다."""
    with engine.connect() as conn:
        columns = {row[1] for row in conn.execute(text("PRAGMA table_info(posts)"))}
        if "linkedin_post_url" not in columns:
            conn.execute(text("ALTER TABLE posts ADD COLUMN linkedin_post_url VARCHAR(500)"))
            conn.commit()
        if "failed_at" not in columns:
            conn.execute(text("ALTER TABLE posts ADD COLUMN failed_at DATETIME"))
            conn.commit()
