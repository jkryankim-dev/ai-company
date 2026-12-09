# 운영 환경 정본 (ops-env)

검증: 최감사 / 2026-10-09 / 통과 — 반려 사유 1건(§2 테스트 워크트리 의존) 정정 재대조 완료, 근거 qa-log.md "ops-env.md 재제출" 항

지시서·runbook의 §검증 방법은 이 문서에서 **인용만** 한다(사규 3조 — ADR 0012 '미실측' 규칙의
기준 문서). 신설: 2026-10-05, 근거 meetings/minutes/2026-10-02-마찰보고-김기획.md 마찰 1.
전 항목 2026-10-05 금일 실측(§각 항목의 실측 계기 병기). 이 문서를 고치기 전에 관련 ADR을 읽는다(사규 9조).

## 1. 구동 방식 (실측 10/2 김기획·10/5 재실측)

- 구동 주체는 **systemd `doore.service`** (enabled). 실행 체인:
  `/usr/bin/node /opt/doore/runtime/supervisor.mjs` → gateway.mjs·scheduler.mjs.
- 유닛 실물: `/etc/systemd/system/doore.service` + drop-in `doore.service.d/10-user.conf`.
  **base 유닛의 `User=root`·`/root/doore` 기재는 drop-in으로 전부 무효**다 — drop-in이
  `User=doore`·`Group=doore`·`WorkingDirectory=/opt/doore`·`ExecStart`(초기화 후 /opt/doore 경로)로
  덮는다. base 파일만 읽고 판단하지 않는다.
- 미사용 유물(실행 절차에 쓰지 않는다): `stop-doore.bat`·`start-doore.bat`(Windows 전용 —
  @echo off·powershell, 본 서버 Linux), `ecosystem.config.cjs`(pm2 — `command -v pm2` 부재,
  10/2·10/5 실측).

## 2. 런타임·권한 (실측 10/5)

- Node **v22.22.1** (`node --version`). 테스트는 glob 형식만 유효:
  `node --test "runtime/tests/*.test.mjs"` — 디렉터리 지정 `node --test runtime/tests/`는
  진입점 취급돼 실패(이빌드 10/1 실측, runtime/docs/issue-8-status-display-spec.md:33-34).
- **테스트 명령은 feature 워크트리(`projects/.worktrees/dev_N/`) 안에서만 실행한다.**
  main(`/opt/doore`)에는 `runtime/tests/` 디렉터리 자체가 없어(10/8 실측: 부재) main에서 같은
  명령을 돌리면 **거짓 "0 tests"로 조용히 끝난다** — 결과가 "0 tests"이면 워크트리 밖에서 실행한
  거짓 음성이다(10/6 반려 사유 1 정정. 테스트 실물은 10/8 기준 dev_1 워크트리에만 2파일:
  gateway-persist·gateway-status, dev_2 부재 실측).
  (정정 2026-12-09, 이빌드 — 큐 #151 이행 금일 실측: main에도 11/23 큐 #91 main 직접 편입분
  `runtime/tests/ops-daily-check-standup-file.test.mjs` 1파일이 존재해 'main 거짓 0 tests' 경로는
  소멸, main 현재 함정은 디렉터리 인자 `fail 1`(§4 3번). 워크트리 실행 원칙·파일 실물 수는
  워크트리 기준 그대로)
- 세션 계정 **doore**(uid 1001), **sudo 불가**(9/24 정지표·10/2 김기획 실측과 동일).
  따라서 `systemctl restart doore`(재기동), 서비스 배포·반영은 **대표 전용** 전제다.
- gh 2.63.2는 `~/.local/bin/gh` — PATH 비노출(비로그인 셸은 ~/.profile:26 미적용).
  호출은 전 경로 또는 `PATH="$HOME/.local/bin:$PATH"` 지정(정지표 9/24 실측).
- 운영 게이트웨이는 main 코드로 구동 — feature 브랜치 산출물의 실기동은 배포(대표 전용) 후.

## 3. 대표 전용 전제 목록 (사규 6조)

재기동(systemctl restart doore) / 배포·머지 반영 / `!지시` 발신 / 콘솔값 입력(org/console-input.md).
지시서의 검증 방법에 이 구분이 필요하면 "대표 발신 전제"로 표기한다(사규 3조, ADR 0012).

## 4. §검증 방법 기재 규격 (큐 #24 채택 이행, 2026-10-16 신설 김기획)

지시서·이슈의 §검증 방법에 아래 2항을 적용한다. 근거: org/proposals.md 큐 #24 판정칸(채택,
조건부 — 2026-10-15 종합). 사규 3조 본문 개정은 대표 전용이라 이 문서와 배정표 운영 규칙에만
반영한다.

1. **실행 경로 병기** — 명령은 실행 디렉터리(main `/opt/doore` 체크아웃인지 feature 워크트리
   `projects/.worktrees/dev_N/`인지)와 함께 적는다(§2 워크트리 의존).
2. **'결과 0건 = 경로 오류 의심'** — 검색·테스트·집계 명령의 결과가 0건이면 성공이 아니라
   경로 오류(거짓 음성)로 먼저 의심한다. 테스트 명령은 기대 출력(예: "N tests")까지 적는다.
3. **node --test는 파일 경로 지정** — 테스트 명령은 `.test.mjs` 파일 경로(또는 §2 glob 형식)를
   지정하는 형태로 작성한다. 디렉터리 인자는 runner가 디렉터리 자체를 단일 대상으로 실행해
   fail이며, 이때 `fail 1` 출력이 정상 종료로 착각할 위험이 있다(2026-12-09 편입, 이빌드 —
   큐 #151 자체 채택 이행. 금일 main 실측: 파일 경로 지정 3/3 통과, 디렉터리 인자 fail 1·pass 0).
