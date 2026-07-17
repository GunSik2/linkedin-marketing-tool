# LinkedIn Marketing Tool

LinkedIn 조직 페이지 마케팅 도구. 예약 포스팅 + 성과 분석(예정).

## 기능

| 기능 | 상태 |
|------|------|
| 예약 포스팅 | ✅ v0.1.0 |
| 성과 분석 대시보드 | 🔜 예정 (#4) |

## 시작하기

### 1. 환경변수 설정

```bash
cp .env.example .env
# .env 편집: LINKEDIN_ORG_ACCESS_TOKEN, LINKEDIN_ORG_URN 입력
# 토큰 발급: python paasup-brain/scripts/linkedin_auth.py --org
```

### 2. 백엔드 실행

```bash
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload --port 8000
```

### 3. 프론트엔드 실행

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

## 아키텍처

```
사용자 (브라우저 :5173)
  └─ POST /api/posts (내용 + 발행 시각)
       └─ FastAPI (:8000) → SQLite (posts.db)
            └─ APScheduler (1분 간격)
                 └─ 발행 시각 도달 → LinkedIn API POST /rest/posts
```

## 기여하기

이 프로젝트는 Hyper-Waterfall 방법론으로 개발됩니다.
Claude Code(AI)와 함께 Issue → 계획서 → 구현 → PR 절차로 참여합니다.

→ [CONTRIBUTING.md](./CONTRIBUTING.md) 참고

## 개발 현황

- [Issue #3](https://github.com/GunSik2/linkedin-marketing-tool/issues/3) — 예약 포스팅
- [Issue #4](https://github.com/GunSik2/linkedin-marketing-tool/issues/4) — 성과 분석
