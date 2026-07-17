# Contributing to linkedin-marketing-tool

이 프로젝트는 **Hyper-Waterfall** 방법론으로 개발됩니다.
Claude Code(AI)가 구현을 담당하고, 사람이 방향·검증·승인을 담당합니다.

## 개발 환경 설정

### 1. Claude Code 설치

```bash
npm install -g @anthropic-ai/claude-code
```

### 2. 레포 클론 및 환경변수 설정

```bash
git clone https://github.com/GunSik2/linkedin-marketing-tool.git
cd linkedin-marketing-tool

cp .env.example .env
# .env 편집: LINKEDIN_ORG_ACCESS_TOKEN, LINKEDIN_ORG_URN 입력
```

LinkedIn Org 토큰 발급:

```bash
python paasup-brain/scripts/linkedin_auth.py --org
```

### 3. 로컬 실행

```bash
# 백엔드
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload --port 8000

# 프론트엔드 (별도 터미널)
cd frontend && npm install && npm run dev
# → http://localhost:5173
```

---

## 기여 워크플로우

### 1. Issue 등록

구현할 기능이나 버그를 GitHub Issue로 먼저 등록합니다.
**범위를 구체적으로** 쓸수록 AI 계획서 품질이 높아집니다.

```
제목: [feat] 또는 [fix] 한 줄 설명

범위:
- 구현할 것 (구체적으로)

제외:
- 이번에 하지 않을 것

완료 조건:
- 어떻게 확인할 것인가
```

### 2. Claude Code로 계획서 검토·승인

`claude` 실행 후 Issue를 붙여넣고 계획서를 요청합니다.
`CLAUDE.md`가 자동 로드되어 프로젝트 컨텍스트가 AI에 주입됩니다.

계획서를 받으면 다음을 확인합니다:

- 방향이 맞는가?
- 누락된 엣지 케이스가 있는가?
- 단계 분리가 적절한가?

문제없으면 `진행`으로 승인합니다.

### 3. 로컬에서 직접 확인 (필수)

AI가 구현을 완료하면 **커밋 전에 반드시 로컬에서 직접 실행합니다.**

```bash
# 백엔드 + 프론트엔드 기동 후
# http://localhost:5173 에서 직접 확인
```

확인 항목:

- [ ] 예약 폼에서 포스트 등록이 되는가?
- [ ] 등록 후 목록에 `scheduled` 상태로 나타나는가?
- [ ] 취소 버튼이 동작하는가?
- [ ] 에러 상태(빈 내용, 과거 시각)가 올바르게 처리되는가?

> **AI의 자동 테스트(curl, PowerShell)는 참고용입니다.**
> 실제 동작 확인은 사람이 브라우저에서 직접 해야 합니다.

### 4. 피드백 후 PR

직접 확인 중 발견한 이슈는 Claude Code에 피드백을 주고 수정합니다.
문제없으면 커밋하고 PR을 올립니다.

```bash
git checkout -b feat/#이슈번호
git add .
git commit -m "feat: 설명 (issue #n)"
git push origin feat/#이슈번호
# → GitHub에서 PR 생성
```

---

## 브랜치 전략

```
main / master   ← 항상 동작하는 상태
feat/#{n}       ← 기능 작업 브랜치
fix/#{n}        ← 버그 수정 브랜치
```

## 참고

- [Hyper-Waterfall 방법론](https://github.com/edwardkim/rhwp/blob/main/mydocs/manual/hyper_waterfall.md)
- [Claude Code 공식 문서](https://docs.anthropic.com/claude-code)
