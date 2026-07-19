import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv

load_dotenv()  # 아래 로컬 모듈 import 시점에 env var를 읽는 코드(oauth.register 등)가 있으므로 먼저 로드

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.sessions import SessionMiddleware

from .database import engine, Base, run_migrations
from .routers import auth, posts, settings
from .services.auth import get_current_user
from .services.scheduler import start_scheduler, stop_scheduler

# DB 테이블 초기화
Base.metadata.create_all(bind=engine)
run_migrations()


@asynccontextmanager
async def lifespan(app: FastAPI):
    start_scheduler()
    yield
    stop_scheduler()


app = FastAPI(title="LinkedIn Marketing Tool", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    SessionMiddleware,
    secret_key=os.environ["SESSION_SECRET_KEY"],
    same_site="lax",
    https_only=False,  # 운영 배포 시 True로 변경 필요
)

app.include_router(auth.router, prefix="/api")
app.include_router(posts.router, prefix="/api", dependencies=[Depends(get_current_user)])
app.include_router(settings.router, prefix="/api", dependencies=[Depends(get_current_user)])


@app.get("/api/health")
def health():
    return {"status": "ok", "version": "0.1.0"}
