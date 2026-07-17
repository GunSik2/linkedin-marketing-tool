# linkedin-marketing-tool — CLAUDE.md

## 프로젝트 개요

LinkedIn 마케팅 도구 웹앱. FastAPI 백엔드 + React 프론트엔드.

| 기능 | 이슈 | 상태 |
|------|------|------|
| 예약 포스팅 | #3 | 진행 중 |
| 마케팅 성과 분석 | #4 | 예정 |

## 기술 스택

| 레이어 | 기술 |
|--------|------|
| 백엔드 | Python 3.11+, FastAPI, APScheduler, SQLAlchemy, SQLite |
| 프론트엔드 | React 18, Vite, Recharts |
| 인증 | .env 파일 (LINKEDIN_ORG_ACCESS_TOKEN, LINKEDIN_ORG_URN) |

## 디렉토리 구조

```
linkedin-marketing-tool/
├── backend/
│   ├── main.py              ← FastAPI 앱 진입점 + APScheduler 시작
│   ├── routers/
│   │   └── posts.py         ← /api/posts 엔드포인트
│   ├── services/
│   │   ├── linkedin.py      ← LinkedIn API 호출
│   │   └── scheduler.py     ← 예약 발행 워커
│   ├── models.py            ← SQLAlchemy 모델
│   ├── database.py          ← DB 연결
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   └── api.js           ← 백엔드 API 호출
│   └── package.json
├── .env.example
├── .gitignore
└── CLAUDE.md
```

## LinkedIn API

- 버전: 202601
- 포스트 발행: POST /rest/posts (즉시 발행 — 예약은 앱에서 처리)
- 스케줄러가 scheduled_at 도달 시 자동 호출

## 워크플로우 (Hyper-Waterfall)

```
GitHub Issue 등록 → AI 계획서 → 사람 승인 → 단계별 구현 → Issue 클로즈
```

## 품질 기준

- LinkedIn API 오류(401/403/429) 시 명확한 에러 메시지
- .env 절대 커밋 금지 (.gitignore 필수)
- 미확인 API 응답 필드 추정 금지 — 실제 응답 기반으로만 구현
