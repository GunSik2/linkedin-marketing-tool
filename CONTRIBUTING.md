# Contributing to linkedin-marketing-tool

이 프로젝트는 **Hyper-Waterfall** 방법론으로 개발됩니다.
AI(Claude Code)와 사람이 역할을 나눠 진행하는 방식입니다.

## 개발 환경 설정

### 1. Claude Code 설치

```bash
npm install -g @anthropic-ai/claude-code
```

> Claude Code가 없으면 전통적인 방식으로 기여할 수 있습니다.
> 하지만 이 가이드는 Claude Code 기반 워크플로우를 설명합니다.

### 2. 레포 클론 및 환경변수 설정

```bash
git clone https://github.com/GunSik2/linkedin-marketing-tool.git
cd linkedin-marketing-tool

cp .env.example .env
# .env 편집: LINKEDIN_ORG_ACCESS_TOKEN, LINKEDIN_ORG_URN 입력
```

LinkedIn Org 토큰 발급:

```bash
# paasup-brain이 있는 경우
python paasup-brain/scripts/linkedin_auth.py --org
```

### 3. 백엔드 실행

```bash
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload --port 8000
```

### 4. 프론트엔드 실행

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

---

## Hyper-Waterfall 개발 워크플로우

기여하고 싶은 기능이나 버그가 있을 때 아래 절차를 따릅니다.

### Step 1. Issue 등록

GitHub에 Issue를 먼저 등록합니다. 핵심은 **범위를 명확히** 쓰는 것입니다.

```
제목: [feat] 또는 [fix] 한 줄 설명

범위:
- 구현할 것 (구체적으로)
- ...

제외:
- 이번에 하지 않을 것
- ...

완료 조건:
- 어떻게 확인할 것인가
```

막연한 "기능 추가"보다 엔드포인트, 데이터 형식, 제외 범위까지 쓸수록 AI 계획서 품질이 높아집니다.

### Step 2. Claude Code로 계획서 받기

```bash
claude
```

Claude Code를 실행하면 `CLAUDE.md`가 자동으로 컨텍스트에 로드됩니다.
Issue 번호와 내용을 붙여넣고 계획서를 요청합니다:

```
Issue #5 구현 계획서 작성해줘.

[Issue 내용 붙여넣기]
```

AI가 단계별 수행 계획서를 제출합니다.

### Step 3. 계획서 검토·승인

계획서를 읽고 최소 3가지를 확인합니다:

- 방향이 맞는가?
- 누락된 엣지 케이스가 있는가?
- 단계 분리가 적절한가?

수정이 필요하면 피드백을 주고, 문제없으면 승인합니다:

```
진행
```

### Step 4. 단계별 구현

AI가 각 Step을 구현하고 완료 보고서를 제출합니다.
보고서를 읽고 검증한 뒤 다음 Step을 승인합니다.

> **AI의 출력을 읽지 않고 수락하지 않습니다.**
> 코드를 이해하지 못하면 질문하세요.

### Step 5. 피드백 및 PR

구현 완료 후 발견한 이슈나 개선점을 코멘트로 남기고 PR을 올립니다.

---

## 브랜치 전략

```
main        ← 항상 동작하는 상태
feat/#{n}   ← Issue #n 작업 브랜치
fix/#{n}    ← 버그 수정 브랜치
```

## 커밋 메시지 형식

```
feat: 한 줄 설명 (issue #n)
fix: 한 줄 설명 (issue #n)
```

## 참고

- [Hyper-Waterfall 방법론](https://github.com/edwardkim/rhwp/blob/main/mydocs/manual/hyper_waterfall.md)
- [Claude Code 공식 문서](https://docs.anthropic.com/claude-code)
