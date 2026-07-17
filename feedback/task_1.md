# 피드백 — linkedin-marketing-tool Issue #3

> 작성일: 2026-07-17
> 이슈: [#3 LinkedIn 예약 포스팅 기능](https://github.com/GunSik2/linkedin-marketing-tool/issues/3)

## 발견 사항

1. [발견] LINKEDIN_ORG_ACCESS_TOKEN 만료 (60일 주기)
   → E2E 테스트 전 `linkedin_auth.py --org` 재실행 필요.
   → 다음 이슈 시작 전 체크리스트로 추가.

2. [발견] Node.js 프로젝트를 한글·공백 포함 경로에서 실행 불가
   → 신규 프로젝트는 처음부터 `paasup-ax/` 하위에 생성할 것.
   → CLAUDE.md에 "Node 프로젝트 경로 규칙" 추가 예정.

3. [완료] APScheduler 워커 동작 확인 (로그 기반)
   → 실제 LinkedIn 발행 E2E는 토큰 재발급 후 진행.

4. [완료] POST/GET/DELETE 전 시나리오 통과
   → 유효성 검증(3,000자 초과, 과거 시각) 정상 동작.

5. [누락] 사용자의 로컬 브라우저 검증 없이 커밋·푸시됨
   → AI 자동 테스트(curl/PowerShell)만으로 push한 것은 잘못된 절차.
   → 커밋 전 `http://localhost:5173` 직접 확인 단계 필요.
   → CONTRIBUTING.md에 "로컬에서 직접 확인 (필수)" 단계 추가 완료.
   → 다음 이슈부터 반드시 적용.

## 다음 이슈 시작 전 체크리스트

- [ ] `linkedin_auth.py --org` 실행 → `LINKEDIN_ORG_ACCESS_TOKEN` 갱신 확인
- [ ] 백엔드 + 프론트엔드 로컬 기동 후 `http://localhost:5173` 브라우저 확인
