// 두레 - 일일 실측 3종 (콘솔 무입력·inbox/pending·무인증 REST)
// 사용법: node runtime/ops-daily-check.mjs
// 출력: 테스트 일지 묶음 행 실측 근거 양식(test-journal.md 기록 규칙)과 동일 구성의 1행.
//   일지 양식 부가 항목(최종 커밋)도 함께 출력한다.
// 근거: org/proposals.md 큐 #12 채택(2026-10-07 종합) 이행 — 검증: 당일 수동 실측 결과와 대조.
// 2026-10-30 큐 #51 자체 채택(2026-10-29) 이행: '검증 대기 48시간 초과' 항 추가(아래 §5).
// 2026-11-02 큐 #32 이행(채택 2026-10-22 종합): '직전 세션 스탠드업 산출물 존재 점검' 항 추가(아래 §6).
// 2026-11-12 큐 #74③ 자체 채택 이행: '검증 대기 상태값 불일치' 항 추가(아래 §5).
// 2026-11-18 큐 #84·#85 자체 채택 이행: '종합절 오류 감지 시 판정 기한 도래 무판정 큐'·
//   '배정표↔열린 이슈 담당 불일치' 항 추가(아래 §8).
// 2026-11-18 큐 #81② 자체 채택 이행: 열린 이슈 전문 org/issues-open.md 매일 덠프(아래 §7).
// 2026-11-23 큐 #98·#99 자체 채택 이행: '마찰보고 예고 처방 미접수' 감지 항 추가(아래 §8)·
//   §5·§8 감지 그룹 전일 스냅숏 대비 무변동 압축(runtime/state/ops-daily-snap.json 보관).
// 2026-11-23 큐 #96·#97② 자체 채택 이행: '기한 미도래 무판정 큐' 나열 추가(판정칸 공란 전체를
//   1회 출력으로)·approvals #14 '직전 재상신 실행일' 경과 탐지(주 1회 규정 초과 시 — 아래 §8).
// 2026-11-23 큐 #91 자체 채택 이행: §6 섹션 파일명 정규식 슬러그부 한글 허용(개인별 섹션 파일 대응).
// 2026-11-25 큐 #108① 자체 채택 이행: §8 '규칙 3 요건 성립(기한 경과+판정칸 공란)' 태그 행 추가.
// 2026-11-26 큐 #116 자체 채택 이행: §8 '대표 전용 대기 전제 무변경 확인'(approvals #14 미병합
//   팁 증감 + APP_REPO 빈값 여부) 항 추가(아래 §8).
// 2026-11-26 큐 #117·#118 자체 채택 이행: §6 병합본 역방향(병합본 기재·원문 부재) 탐지 + 점검 대상
//   주간 병합본(allhands — 원문 주간결과 개인 파일) 확장.
// 2026-12-07 큐 #138②·#139·#140 자체 채택 이행: §8 '판정 시 확정 무판정 최장 경과(행 번호·N영업일)'
//   상시 노출(#138②)·'규칙 3 요건 성립' 태그 나열에 종점 '요일·시각'+세션 창구 대비 '선행/후행' 병기
//   (#139)·'발행 대기 전제 무변동 확인'(앱 버전·비공개 테스트 상태·approvals #13 — #140①) 추가.
// 2026-12-14 큐 #157 자체 채택 이행: §6 감시 결함 미해소 항목에 해소 기한(감지일+2영업일) 부여·
//   기한 초과 출력 전환(종합자 블로커칸 상승 대상 표기 — ADR 0015 준용)·창 이탈 미해소 상시 추적
//   (큐 #129 '이탈 당일 1회 보고 후 추적 종료' 폐지).
// 2026-12-14 큐 #169·#170 자체 채택 이행: §6 오염 조건 '원문 대비 축소'(병합본 비공란 행수 < 원문의
//   절반, 원문 6행 이상에서 적용) 추가·§8 dueDetail 나열에 행내 분류(안건문 '분류:' 절 요약) 병기.
// 2026-12-14 큐 #171① 자체 채택 이행: §5 초과 증감의 '신규 편입'을 신규 도래(상한 도래일이 직전
//   실행일 이후 — 금번 실행이 첫 관측 기회)/소급 등록(직전 실행일 이전 — 표 반영 지연)으로 분해하고
//   '해소'를 '판정 해소'로 라벨 전환(제출일 라벨 없는 행·스냅숏 date 부재 시 기존 양식 유지).
// 2026-12-21 큐 #191④ 자체 채택 이행: §8 무판정 감소분(전일 스냅숏 대비 소멸 행)의 해소 사유를
//   사후 원천(proposals.md 해당 행 판정칸)에서 분류해 1행 병기 — 판정칸 기입(채택 등)/폐번(행 부재)/
//   기타(공란 — 기한·분류 수정 의심). #171① 증감 분해의 §8 확장(집계자 수작업 역추적 폐지).
// 2026-12-23 큐 #201 자체 채택 이행: §5 '검증 대기 금일 등록' 1행 추가 — 제출일=금일 행을 검증 몫
//   (지정 검증자)과 상태로 병기해 검증자가 상한 도래일 배정표 재실측이 아니라 당일 출력으로 자기
//   몫을 인지하게 한다(등록일 잔여 의무는 판정[검증 몫]뿐 — 제출 몫[초과 발신]은 미도래).
// 2026-12-24 큐 #188 자체 채택 이행: §6 감지 결함(공란·오염·축소)에 '치환 재료'(원문 파일 경로·원문
//   비공란 행수·병합본 비공란 행수) 병기 — 치유 세션의 원문 탐색·행수 검증 반복 실측 절감.
// 2026-12-24 큐 #189 자체 채택 이행: §8c org 공유 표(assignments·proposals) 행 정합성 감지 추가 —
//   행두 번호 중복·직전 커밋 대비 소실·열 수 불일치(불일치 시 drift 병기).
// 2026-12-24 큐 #206 자체 채택 이행: §8 종합절 판독 가드 — 직전 세션 병합본 부재 시 ENOENT 크래시를
//   '병합본 부재' 출력 1행으로 전환(§6 메인 회의록 부재 가드[큐 #32]와 정합).
// 2026-12-28 큐 #195 자체 채택 이행: §6 직전 정기 회의(스프린트 회고·주간 전사회의) 원문 파일 존재
//   감지 — 완결 블록 ✓종료 직원의 당일 원문(회고=마찰보고-이름·전사회의=주간결과-이름) 부재·뼈대
//   잔존('작성 중' 포함) 행을 나열하고 ✗종료분은 #175 소급 절차 대상으로 별도 표기한다.
// 이전 REST 측정값은 runtime/state/ops-daily.json(gitignore)에 보관해 무변동/변동을 판정한다.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');

// ---- .env 로드 (check.mjs 방식 준용) ----
const env = {};
for (const line of fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/)) {
  const t = line.trim();
  if (!t || t.startsWith('#') || !t.includes('=')) continue;
  const i = t.indexOf('=');
  env[t.slice(0, i).trim()] = t.slice(i + 1).trim();
}

const now = new Date();
const stamp = `${now.getMonth() + 1}/${now.getDate()}`;

// ---- 1. inbox/pending 점검 ----
const pending = fs.readdirSync(path.join(ROOT, 'inbox/pending')).filter(f => f !== '.gitkeep');
const inboxNote = pending.length
  ? `수신 ${pending.length}건(${pending.join(', ')})`
  : '수신 0건·.gitkeep 외 부재';

// ---- 2. 최종 커밋 (일지 양식 부가 항목 — 시각은 KST, 자동 저장 커밋 메시지 관례와 동일) ----
const GIT_OPT = { cwd: ROOT, env: { ...process.env, TZ: 'Asia/Seoul' } };
const last = execSync(`git log -1 --pretty=format:'%h|%ad' --date=format-local:'%-m/%-d %H:%M'`, GIT_OPT)
  .toString().split('|');
const kst = new Date(now.getTime() + 9 * 3600e3);
const since = `${kst.getFullYear()}-${String(kst.getMonth() + 1).padStart(2, '0')}-${String(kst.getDate()).padStart(2, '0')} 00:00 +09:00`;
const todayCount = parseInt(execSync(`git rev-list --count --since='${since}' HEAD`, { cwd: ROOT }).toString(), 10);
const commitNote = `최종 커밋 ${last[0]}(${last[1]}), 금일(KST) 커밋 ${todayCount}건`;

// ---- 3. console-input 무입력 확인 ----
// '붙여넣는 곳' 절에 안내 괄호행 외 본문이 있으면 대표 값 도착으로 본다.
const ci = fs.readFileSync(path.join(ROOT, 'org/console-input.md'), 'utf8');
const section = ci.split('## 붙여넣는 곳')[1] || '';
const hasInput = section.split(/\r?\n/).some(l => {
  const t = l.trim();
  return t && !t.startsWith('(') && !t.startsWith('—');
});
const consoleNote = hasInput ? '입력 감지(대표 값 도착 — 이관 몫)' : '무입력';

// ---- 4. 무인증 REST 무변동 조회 (meeting.mjs:62 방식 준용) ----
const m = (env.GITHUB_REPO || '').match(/([\w.-]+)\/([\w.-]+?)(?:\.git)?$/);
let restNote = '측정 불가(GITHUB_REPO 미인식)';
let openList = null; // §7 덤프용 원본 목록(큐 #81②)
if (m) {
  try {
    const r = await fetch(`https://api.github.com/repos/${m[1]}/${m[2]}/issues?state=open&per_page=30`, {
      headers: { 'User-Agent': 'doore', Accept: 'application/vnd.github+json' },
    });
    if (!r.ok) restNote = `측정 불가(HTTP ${r.status})`;
    else {
      const list = (await r.json()).filter(i => !i.pull_request);
      const open = list.length;
      openList = list;
      const stateFile = path.join(ROOT, 'runtime/state/ops-daily.json');
      const prev = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : null;
      restNote = prev
        ? `무인증 REST open ${open}건(${prev.open === open ? '무변동' : `변동 ${prev.open}→${open}(${prev.date} 대비)`})`
        : `무인증 REST open ${open}건(첫 회 측정 — 이전값 없음)`;
      fs.writeFileSync(stateFile, JSON.stringify({ open, date: now.toISOString().slice(0, 10) }));
    }
  } catch (e) { restNote = `측정 불가(${e.message})`; }
}

// ---- 5. 검증 대기 48시간 상한 초과 행 (org/assignments.md '검증 대기' 표 — 큐 #51) ----
// 상한은 제출 익일 스탠드업(48시간). 제출일+2일 도래 시점부터 초과로 본다
// (10/19 제출→10/21 판정을 초과로 센 W10 집계 산식과 동일 기준).
// 상태값 규격: 미판정 행은 'QA 대기'(큐 #22 채택 — 배정표 '검증 대기' 절 설명문 인용),
// 불일치 행을 아래 탐지한다(큐 #74③).
const asg = fs.readFileSync(path.join(ROOT, 'org/assignments.md'), 'utf8');
const waitTable = (asg.split('## 검증 대기')[1] || '').split(/\r?\n/);
const pad = n => String(n).padStart(2, '0');
const ktoday = `${kst.getFullYear()}-${pad(kst.getMonth() + 1)}-${pad(kst.getDate())}`;
const over = [];
const badState = [];
for (const line of waitTable) {
  const c = line.split('|').map(s => s.trim());
  if (c.length < 5 || !/^\d{4}-\d{2}-\d{2}$/.test(c[3] || '')) continue; // 표 머리행·비날짜 행 제외
  const judged = /합격|통과|반려/.test(c[4] || ''); // 판정 완료(부분 통과 포함) 행
  if (!judged && !/^QA 대기/.test(c[4] || '')) {
    const label = c[1].length > 24 ? `${c[1].slice(0, 24)}…` : c[1];
    badState.push(`${label}(상태 '${c[4] || '(공백)'}')`);
  }
  if (judged) continue; // 판정 완료 행은 상한 계산에서 제외
  const due = new Date(Date.parse(`${c[3]}T00:00:00Z`) + 2 * 86400e3).toISOString().slice(0, 10);
  if (ktoday >= due) {
    const label = c[1].length > 24 ? `${c[1].slice(0, 24)}…` : c[1];
    over.push(`${label}(제출 ${c[3]})`);
  }
}
// ---- 5a. 검증 대기 금일 신규 등록 행 (org/proposals.md 큐 #201, 2026-12-23) ----
// 제출일=금일 행을 1행으로 나열한다(제출·검증 몫 구분 — 등록일 잔여 의무는 판정[검증 몫]뿐,
// 제출 몫[초과 발신]은 상한 도래 전이라 미도래). 지정 검증자를 행마다 병기해 검증자가 상한 도래일
// 배정표 재실측이 아니라 당일 §5 출력으로 자기 몫을 인지하게 한다(#167·#187 등록→인지 지연 폐지).
const fresh = [];
for (const line of waitTable) {
  const c = line.split('|').map(s => s.trim());
  if (c.length < 5 || !/^\d{4}-\d{2}-\d{2}$/.test(c[3] || '') || c[3] !== ktoday) continue;
  const judged = /합격|통과|반려/.test(c[4] || '');
  const who = (c[2] || '').split('(')[0].trim() || '검증자 미기재';
  const label = c[1].length > 24 ? `${c[1].slice(0, 24)}…` : c[1];
  fresh.push(`${label}(검증 몫 ${who}·${judged ? '금일 판정 완료' : 'QA 대기'})`);
}
const freshNote = fresh.length
  ? `검증 대기 금일 등록 ${fresh.length}건(잔여 몫=검증[판정] — 제출 몫 미도래, 큐 #201): ${fresh.join(' · ')}`
  : '검증 대기 금일 등록 0건(큐 #201)';
// ---- 5b. 감지 그룹 전일 스냅숏 대비 압축 (org/proposals.md 큐 #99, 2026-11-23) ----
// §5·§8 감지 그룹(초과·상태값 불일치·무판정·담당 불일치)을 직전 실행 스냅숏과 대비해 변화 행만
// 상세 출력하고 무변동 그룹은 '잔여 N건(무변동)' 1행으로 압축한다. 산식(초과 판정·기한 계산·대조
// 로직) 불변 — 출력 양식만. 스냅숏은 runtime/state/ops-daily-snap.json(gitignore)에 보관.
const snapFile = path.join(ROOT, 'runtime/state/ops-daily-snap.json');
const prevSnap = fs.existsSync(snapFile) ? JSON.parse(fs.readFileSync(snapFile, 'utf8')) : null;
const cmp = (label, cur, key, overDelta) => {
  const prev = prevSnap && Array.isArray(prevSnap[key]) ? prevSnap[key] : null;
  if (!prev) return `${label} ${cur.length}건 — ${cur.join(' · ')}(스냅숏 기준 없음 — 큐 #99 첫 회)`;
  const added = cur.filter(x => !prev.includes(x));
  const gone = prev.filter(x => !cur.includes(x));
  const stay = cur.length - added.length;
  const parts = [];
  // 큐 #171①(2026-12-14): 초과 그룹은 '신규 편입'을 분해한다. 상한 도래일(due=제출+2일)이 직전
  // 실행일 이후면 신규 도래(금번 실행이 첫 관측 기회), 이전이면 소급 등록(직전 실행에서 이미 초과였어야
  // 할 행의 지반 표 반영 — 12/8 큐 #121 소급 +23행 사례). 제출일 라벨이 없는 행·스냅숏 date 부재 시
  // 기존 통합 양식을 유지한다(분류 불능 추정 금지).
  const dueOf = x => {
    const m = x.match(/\(제출 (\d{4}-\d{2}-\d{2})\)/);
    return m ? new Date(Date.parse(`${m[1]}T00:00:00Z`) + 2 * 86400e3).toISOString().slice(0, 10) : null;
  };
  if (added.length && overDelta && prevSnap.date) {
    const fresh = [], back = [];
    for (const x of added) { const d = dueOf(x); (d && d <= prevSnap.date ? back : fresh).push(x); }
    if (fresh.length) parts.push(`신규 도래 ${fresh.length}: ${fresh.join(' · ')}`);
    if (back.length) parts.push(`소급 등록 ${back.length}: ${back.join(' · ')}`);
  } else if (added.length) {
    parts.push(`신규 편입 ${added.length}: ${added.join(' · ')}`);
  }
  if (gone.length) parts.push(`${overDelta ? '판정 해소' : '해소'} ${gone.length}: ${gone.join(' · ')}`);
  if (stay) parts.push(`잔여 ${stay}건(무변동)`);
  if (!parts.length) parts.push('0건(전일 대비 변화 없음)');
  return `${label} ${cur.length}건 — ${parts.join(' · ')}`;
};
const waitNote = cmp('검증 대기 48시간 초과', over, 'over', true);
const badNote = cmp('검증 대기 상태값 불일치(큐 #74③)', badState, 'bad');

// ---- 6. 직전 세션 스탠드업 산출물 존재 점검 (org/proposals.md 큐 #32) ----
// 직전 세션 = 금일 이전 중 스탠드업 산출물(메인·부서별 섹션)이 마지막으로 존재한 날.
// 점검: 메인 회의록 파일 · 섹션 파일 제출(기준선 = 그 직전 세션 제출 부서) · 섹션 파일 상단 각주.
// 한계: 섹션 '미제출' 탐지 단위는 부서(큐 #45 dry-run 차이 ①과 동일 한계) — 제출된 파일 내
// 개인 서브섹션의 병합본 공란은 아래 #102② 탐지로 보완한다.
const mins = path.join(ROOT, 'meetings/minutes');
// 직원 명부(가이드 §1 부서 슬러그 표 소속 9인 — org/standup-section-guide.md). 병합본의 직원
// 서브섹션 판별에 쓴다(큐 #117·#118, 2026-11-26).
const STAFF = ['김기획', '박빌드', '이빌드', '오운영', '서카피', '최감사', '정지표', '남기록', '한실장'];
const seen = {};
for (const f of fs.readdirSync(mins)) {
  const fm = f.match(/^(\d{4}-\d{2}-\d{2})-standup(?:-([a-z가-힣-]+))?\.md$/);
  if (!fm || fm[1] >= ktoday) continue;
  (seen[fm[1]] ??= { main: false, slugs: [] });
  if (fm[2]) seen[fm[1]].slugs.push(fm[2]); else seen[fm[1]].main = true;
}
const sdates = Object.keys(seen).sort();
let standupNote;
if (!sdates.length) standupNote = '직전 세션 산출물 없음(최초 실행)';
else {
  const cur = seen[sdates.at(-1)];
  const base = sdates.at(-2) ? seen[sdates.at(-2)].slugs : [];
  const missing = base.filter(s => !cur.slugs.includes(s));
  const noNote = cur.slugs.filter(s => {
    const head = fs.readFileSync(path.join(mins, `${sdates.at(-1)}-standup-${s}.md`), 'utf8')
      .split(/\r?\n/).slice(0, 8).join('\n');
    return !head.includes('부서별 섹션 파일');
  });
  // 큐 #102②(2026-11-23): 병합본 서브섹션 공란(원문 존재) 탐지 — 원문 섹션 파일의 개인
  // 서브섹션(## 이름)이 메인 회의록에 없으면 나열한다(가이드 §3 7번 즉시 편입 대상의 자동 탐지).
  // 2026-11-24 정정(남기록): 헤더 존재 유무만 보아 '헤더 있음·본문 공란'(2026-11-23 정지표 사례)이
  // 미탐지였다 — 서브섹션별 본문 비어 있지 않은 행 수까지 세어 0행이면 공란으로 탐지한다.
  const blank = [];
  let ghost = [];
  if (cur.main) {
    const mainBody = {};
    const mainHeads = new Set();
    let head = null;
    for (const l of fs.readFileSync(path.join(mins, `${sdates.at(-1)}-standup.md`), 'utf8').split(/\r?\n/)) {
      if (l.startsWith('## ')) { head = l.slice(3).split(/\s*[(:：]/)[0].trim(); mainHeads.add(head); }
      else if (head && l.trim()) mainBody[head] = (mainBody[head] || 0) + 1;
    }
    const filed = new Set(cur.slugs.flatMap(s =>
      fs.readFileSync(path.join(mins, `${sdates.at(-1)}-standup-${s}.md`), 'utf8')
        .split(/\r?\n/).filter(l => /^## [^\s(（:：]/.test(l))
        .map(l => l.slice(3).split(/\s*[(:：]/)[0].trim()).filter(n => n)));
    blank.push(...[...filed].filter(n => !mainBody[n]));
    // 큐 #117(2026-11-26): 병합본 역방향 오기 탐지 — 메인 회의록에 직원 서브섹션이 기재됐는데(라이브
    // digest 수집분 포함) 당일 섹션 파일(원문)에 그 서브섹션이 부재하면 나열한다. 원문 없는 수집분은
    // 실측 대조가 불가하다(2026-11-23 병합본에 8월 시점 보고가 재수록된 사례 — #102②는 역방향 공백).
    ghost = STAFF.filter(n => mainHeads.has(n) && !filed.has(n));
  }
  // 큐 #141(2026-12-07): '양쪽 부재'(병합본·원문 전부 없음) 결석 나열 — 직전 세션 날짜의 부서 슬러그
  // 8종(가이드 §1) 대비 섹션 파일(부서 파일·개인별 파일 포함)이 하나도 없는 부서를 나열한다.
  // 공란(#102②)·역방향(#117)·오염(#118)은 모두 병합본 또는 원문 한쪽 존재를 전제해 양쪽 부재를 못 본다.
  const SLUGS = ['dev', 'pm', 'ops', 'marketing', 'qa', 'analyst', 'librarian', 'chief-of-staff'];
  const absent = SLUGS.filter(s => !cur.slugs.some(x => x === s || x.startsWith(s + '-')));
  const lost = [
    ...(cur.main ? [] : ['메인 회의록 부재']),
    ...(missing.length ? [`섹션 미제출 ${missing.join('·')}(직전 세션 제출분)`] : []),
    ...(noNote.length ? [`상단 각주 없음 ${noNote.join('·')}`] : []),
  ];
  standupNote = `직전 세션(${sdates.at(-1)}) 산출물 메인 ${cur.main ? '존재' : '부재'}·섹션 ${cur.slugs.length}부 제출`
    + (lost.length ? ` — 소실 의심: ${lost.join(' / ')}` : '·이상 없음')
    + (cur.main ? `·병합본 공란(원문 존재) ${blank.length}건${blank.length ? ` — ${blank.join('·')}` : ''}(큐 #102②)` : '')
    + (cur.main ? `·병합본 기재·원문 부재 ${ghost.length}건${ghost.length ? ` — ${ghost.join('·')}` : ''}(내용 검증 불가 — 큐 #117)` : '')
    + `·섹션 결석 ${absent.length}부${absent.length ? ` — ${absent.join('·')}` : ''}(부서·개인 파일 전부 부재 — 큐 #141)`;
}

// 큐 #118(2026-11-26): §6 점검 대상 확장 — 주간 단위 병합본. allhands 병합본(-allhands.md)이
// 주간결과 개인 원문(-주간결과-{이름}.md)의 병합처다(별도 '-주간결과.md' 병합 파일은 부재 —
// 2026-11-26 실측). 공란·누락(원문 존재·병합본 서브섹션 부재/본문 0행)과 역방향(#117과 동일 산식)을
// 직전 allhands에 적용한다(기록관 복구 범위 정렬 — 가이드 §3 7번·librarian.md, 큐 #82).
const ahDates = fs.readdirSync(mins)
  .map(f => f.match(/^(\d{4}-\d{2}-\d{2})-allhands\.md$/))
  .filter(Boolean).map(m => m[1]).filter(d => d < ktoday).sort();
let weeklyNote = '주간 병합본 점검 대상 부재(직전 allhands 파일 없음 — 큐 #118)';
if (ahDates.length) {
  const ad = ahDates.at(-1);
  const ahBody = {};
  const ahHeads = new Set();
  let ah = null;
  for (const l of fs.readFileSync(path.join(mins, `${ad}-allhands.md`), 'utf8').split(/\r?\n/)) {
    if (l.startsWith('## ')) { ah = l.slice(3).split(/\s*[(:：]/)[0].trim(); ahHeads.add(ah); }
    else if (ah && l.trim()) ahBody[ah] = (ahBody[ah] || 0) + 1;
  }
  const filedW = new Set(fs.readdirSync(mins)
    .map(f => f.match(new RegExp(`^${ad}-주간결과-(.+)\\.md$`)))
    .filter(Boolean).map(m => m[1]));
  const missW = STAFF.filter(n => filedW.has(n) && !(ahBody[n] > 0));
  const ghostW = STAFF.filter(n => ahHeads.has(n) && !filedW.has(n));
  weeklyNote = `주간 병합본(${ad} allhands) 점검 — 공란·누락 ${missW.length}건${missW.length ? `(${missW.join('·')})` : ''}·역방향 ${ghostW.length}건${ghostW.length ? `(${ghostW.join('·')})` : ''}(큐 #118)`;
}

// 큐 #129(2026-11-30): §6 미인용 오염 탐지 + 감지 결과 미해소 경과 출력. ① 원문 서브섹션이 존재하는데
// 병합본 해당 서브섹션이 3행 미만·원문 인용 표기('원문 제출:' 등) 부재면 '오염 의심(원문 존재·병합본
// 미인용)'으로 나열한다(2026-11-26 김기획 도구 호출 파편·박빌드 "어" 사례 — #102②(0행)·#117(원문 부재)
// 어느 유형에도 미탐지. 원문 존재 + 짧은 본문 = 수집 파편 의심). ② 점검 대상을 직전 세션에서 최근
// 5영업일 병합본으로 확장하고, 감지 결함은 해소(병합본 정정·편입)될 때까지 스냅숏 등록일 기준 '미해소
// 경과 N일'로 매일 출력한다(직전 세션만 보면 이전 결함이 출력에서 소멸한다 — 11/25분 오염이 11/27
// 출력에 없던 사례. 창 이탈(5영업일 초과) 미해소는 이탈 당일 1회 보고 후 추적 종료 — 2026-12-14
// 큐 #157② 폐지: 이탈 후에도 상시 추적, 아래 still6).
// 큐 #169(2026-12-14): 오염 조건 추가 — '원문 대비 축소'. 병합본 서브섹션 비공란 행 수가 원문(부서·개인
// 파일 중 최대)의 절반 미만이면 본문 탈락으로 본다. 3행을 넘는 세션 절단 파편이 #129 문턱(3행 미만+
// 미인용)을 지나친 경우 대상. 행수가 보존된 재기술 요약본(12/10 §박빌드 사례)은 탐지 밖 — 이행 기록 참조.
// 큐 #188(2026-12-24): 감지 결함(공란·오염·축소)에 '치환 재료' 병기 — 서브섹션별 ① 원문 파일 경로
// ② 원문 비공란 행수 ③ 병합본 비공란 행수. 치유(원문 전사 편입·치환)는 전부 수동이라 치유 세션마다
// 원문 탐색·행수 검증 실측을 반복한다(#188 안건문 근거 — 12/15~12/18 기록관 세션 실적 절반 이상이
// 과거 분 치유 소모). 결함 키 문자열(스냅숏 sec6Defects 대조 키)은 불변 — 재료는 별도 맵(mat6)으로
// 출력에만 병기해 경과 추적 연속성을 보존한다.
const mat6 = {};
const sec6Scan = (d) => {
  const defects = [];
  const day = seen[d];
  if (!day || !day.main) return defects;
  const body = {}, raw = {}, heads = new Set();
  let h = null;
  for (const l of fs.readFileSync(path.join(mins, `${d}-standup.md`), 'utf8').split(/\r?\n/)) {
    if (l.startsWith('## ')) { h = l.slice(3).split(/\s*[(:：]/)[0].trim(); heads.add(h); raw[h] = ''; }
    else if (h) { if (l.trim()) body[h] = (body[h] || 0) + 1; raw[h] += `${l}\n`; }
  }
  const filed = new Set(day.slugs.flatMap(s =>
    fs.readFileSync(path.join(mins, `${d}-standup-${s}.md`), 'utf8')
      .split(/\r?\n/).filter(l => /^## [^\s(（:：]/.test(l))
      .map(l => l.slice(3).split(/\s*[(:：]/)[0].trim()).filter(n => n)));
  const srcRows = {};
  const srcSlug = {}; // 큐 #188: 행수 최대값을 제공한 원문 슬러그(치환 재료 경로)
  for (const s of day.slugs) {
    const one = {};
    let h2 = null;
    for (const l of fs.readFileSync(path.join(mins, `${d}-standup-${s}.md`), 'utf8').split(/\r?\n/)) {
      if (/^## [^\s(（:：]/.test(l)) h2 = l.slice(3).split(/\s*[(:：]/)[0].trim();
      else if (h2 && l.trim()) one[h2] = (one[h2] || 0) + 1;
    }
    for (const [n2, r2] of Object.entries(one)) {
      if ((srcRows[n2] || 0) < r2) { srcRows[n2] = r2; srcSlug[n2] = s; }
    }
  }
  for (const n of filed) {
    // 큐 #188: 치환 재료 — 치유(전사 편입·치환) 대상 3류(공란·미인용·축소)만 병기. 역방향(원문 부재—
    // 승격 몫)·뼈대 잔존(당사자 보완 몫)은 치유 경로가 달라 재료 대상 아니다(안건문 범위).
    const mat = () => `원문 ${d}-standup-${srcSlug[n]}.md·비공란 ${srcRows[n] || 0}행 ↔ 병합본 ${body[n] || 0}행`;
    if (!body[n]) { defects.push(`${n} 공란(원문 존재)`); mat6[`${d} ${n} 공란(원문 존재)`] = mat(); }
    else if (body[n] < 3 && !/원문 제출|원문 편입|원본\s*`/.test(raw[n] || '')) {
      defects.push(`${n} 오염 의심(원문 존재·병합본 미인용)`);
      mat6[`${d} ${n} 오염 의심(원문 존재·병합본 미인용)`] = mat();
    }
    else if (srcRows[n] >= 6 && body[n] * 2 < srcRows[n]) {
      defects.push(`${n} 오염 의심(원문 대비 축소·원문 ${srcRows[n]}행↔병합본 ${body[n]}행)`);
      mat6[`${d} ${n} 오염 의심(원문 대비 축소·원문 ${srcRows[n]}행↔병합본 ${body[n]}행)`] = mat();
    }
  }
  for (const n of STAFF) if (heads.has(n) && !filed.has(n)) defects.push(`${n} 역방향(병합본 기재·원문 부재)`);
  // 큐 #166(2026-12-15): 뼈대 신설 annotation(가이드 §3 14번 — 큐 #152)이 있는 섹션 파일의
  // 사규 5조 3줄 칸(어제/오늘/블로커)에 '작성 중'이 잔존하면 결함으로 나열한다 — 세션이 ✓로
  // 기록돼도 실적 갱신 없이 종료된 경우(#129 문턱 3행 미만 아님·#117 원문 부재 아님·#141 양측
  // 부재 아님 — 전부 미탐지. 12/8·12/11 김기획 사례). 칸 라인 한정은 규칙 문구 인용
  // ('뼈대(오늘 칸 작성 중) 저장' 등 근거 인용문) 오탐 제거 — 금일 이행 시 실측 정정.
  for (const s of day.slugs) {
    const txt = fs.readFileSync(path.join(mins, `${d}-standup-${s}.md`), 'utf8');
    // 큐 #211(2026-12-28): 보조 조건 — annotation 게이트(뼈대 선언/§3 14번 문구)에 걸리지 않는
    // 파일도 칸 라인 값부 전체가 〔작성 중〕형 괄호 마커면 탐지한다(12-23 박빌드 파편 — 세션 ✓
    // 종료 후 4칸 마커 잔존·개설 각주 비표준으로 게이트가 거짓이 되어 미탐지. 문장 중간 삽입형
    // '작성 중' 인용은 값부 전체 마커가 아니라 미매칭 — #166 오탐 변별 유지).
    if (!/뼈대\s*선[작행]|§3 14번/.test(txt)
      && !/^(어제|오늘|블로커)\s*:\s*〔[^〕]*작성 중[^〕]*〕\s*$/m.test(txt)) continue;
    let h2 = null; const wip = [];
    for (const l of txt.split(/\r?\n/)) {
      if (/^## [^\s(（:：]/.test(l)) h2 = l.slice(3).split(/\s*[(:：]/)[0].trim();
      else if (h2 && /^(어제|오늘|블로커)\s*:/.test(l) && l.includes('작성 중') && !wip.includes(h2)) wip.push(h2);
    }
    for (const n of wip) defects.push(`${n} 뼈대 잔존(작성 중 — 가이드 §3 14번)`);
  }
  return defects;
};
const win5 = sdates.filter(d => seen[d].main).slice(-5);
const reg6 = (prevSnap && prevSnap.sec6Defects && typeof prevSnap.sec6Defects === 'object' && !Array.isArray(prevSnap.sec6Defects))
  ? { ...prevSnap.sec6Defects } : {};
const found6 = {};
for (const d of win5) for (const f of sec6Scan(d)) found6[`${d} ${f}`] = reg6[`${d} ${f}`] || ktoday;
// 큐 #157②(2026-12-14): 창 이탈 미해소의 추적 종료를 폐지 — 이탈 항목(키 날짜가 win5 밖)도 매 실행
// 근원 병합본(날짜키 파일)을 재스캔해서 여전히 결함이면 잔류시키고 사라졌으면 해소로 소거한다.
// 추적 종료 조건은 해소뿐이다(12/8 김기획 역방향이 창 이탈 시 미해소인 채로 종료 예정이던 사례).
const still6 = {};
for (const [k, v] of Object.entries(reg6)) {
  if (k in found6 || win5.includes(k.split(' ')[0])) continue; // 창 내 잔여·창 내 해소는 위 산식으로 처리
  const d6 = k.split(' ')[0];
  if (sec6Scan(d6).some(f => k === `${d6} ${f}`)) still6[k] = v;
}
// 큐 #157①·③(2026-12-14): 미해소 항목에 해소 기한(감지일+2영업일, 토·일 건너뜀 — #138② bizDays 산식
// 준용)을 부여한다. 기한 도래 후 미해소면 '기한 초과'로 출력을 전환하고 종합자 블로커칸 상승 대상
// (ADR 0015 준용 — 상승 집행은 종합자 몫)으로 규격만 표기한다.
const addBiz2 = (from) => {
  let t = Date.parse(`${from}T00:00:00Z`);
  for (let left = 2; left > 0;) {
    t += 86400e3;
    const w = new Date(t).getUTCDay();
    if (w !== 0 && w !== 6) left -= 1;
  }
  return new Date(t).toISOString().slice(0, 10);
};
const kept6 = { ...found6, ...still6 };
const disp6 = (entries) => entries.map(([k, v]) => {
  const dl = addBiz2(v);
  // 큐 #188(2026-12-24): 치환 재료 병기 — 키는 그대로 두고 재료만 뒤에 붙인다(스냅숏 키 불변).
  const m6 = mat6[k] ? `·치환 재료: ${mat6[k]}(큐 #188)` : '';
  return ktoday > dl
    ? `${k}(기한 초과 — 해소 기한 ${dl}·종합자 블로커칸 상승 대상)${m6}`
    : `${k}(${v === ktoday ? '금일 발견' : `미해소 경과 ${Math.round((Date.parse(`${ktoday}T00:00:00Z`) - Date.parse(`${v}T00:00:00Z`)) / 86400e3)}일`}·해소 기한 ${dl})${m6}`;
});
const over6 = Object.values(kept6).filter(v => ktoday > addBiz2(v)).length;
const trackNote = (!win5.length && !Object.keys(kept6).length)
  ? '5영업일 병합본 점검 대상 부재(큐 #129)'
  : `최근 5영업일 병합본(${win5.length ? `${win5[0]}~${win5.at(-1)}` : '부재 — 창 이탈 잔여만 존재'}) 감지 결함 ${Object.keys(found6).length}건`
    + (Object.keys(found6).length ? ` — ${disp6(Object.entries(found6)).join(' · ')}` : '(창 내 잔여 0 — 전건 해소)')
    + (Object.keys(still6).length ? ` · 창 이탈 미해소 ${Object.keys(still6).length}건 상시 추적 — ${disp6(Object.entries(still6)).join('·')}(큐 #157②)` : '')
    + `·해소 기한 초과 ${over6}건(종합자 블로커칸 상승 대상 — 큐 #157③)`;

// 큐 #210(2026-12-28): 직전 완결 세션 블록(scheduler.log)의 ✗ 최종 실패 직원을 사유 분류와 함께
// 나열한다 — §6 소실 의심(섹션 미제출·결석)과 병기해 미제출(실행 회피)과 세션 실패(불가항력)를
// 구분한다(12-24 박빌드 이중 실패가 '결석' 1행으로만 기록된 근거. 스크립트 최초 scheduler.log 판독).
let failNote = '직전 세션 ✗ 실패 직원 점검 불가(scheduler.log 부재 — 큐 #210)';
try {
  const slog = fs.readFileSync(path.join(ROOT, 'runtime/logs/scheduler.log'), 'utf8').split(/\r?\n/);
  // 정정(2026-12-28 주간 전사회의 세션 실측): 로그행은 전부 '[시각] ' 접두 형식이라 ^ 앵커가 미매칭,
  // '블록 부재' 폴백만 출력됐다 — 접두를 선택형으로 허용해 재실측(09:00 스탠드업 블록 ✗ 오운영 429 노출 확인).
  const ends = slog.map((l, i) => [/^(?:\[[^\]]*\]\s*)?◀ /.test(l), i]).filter(([m]) => m).map(([, i]) => i);
  const lastEnd = ends.at(-1);
  if (lastEnd !== undefined) {
    const st = slog.map((l, i) => [/^(?:\[[^\]]*\]\s*)?▶ /.test(l), i]).filter(([m]) => m).map(([, i]) => i)
      .filter(i => i < lastEnd).at(-1);
    const kind = (slog[st] || '').match(/▶ (.+?) 실행/)?.[1] || '세션';
    const fails = [];
    for (const l of slog.slice(st, lastEnd)) {
      const m = l.match(/✗ (.+?) 실패: /);
      if (!m || fails.some(f => f.startsWith(`${m[1]}(`))) continue;
      const rest = l.slice(l.indexOf(m[0]) + m[0].length);
      const why = /429/.test(rest) ? 'z.ai 429' : /401|OAuth/.test(rest) ? '401 OAuth'
        : /unrecognized_model/.test(rest) ? 'unrecognized_model'
        : /응답 시간 초과/.test(rest) ? '응답 시간 초과' : '기타';
      fails.push(`${m[1]}(${why})`);
    }
    failNote = `직전 완결 세션(${kind}) ✗ 최종 실패 ${fails.length}건${fails.length ? ` — ${fails.join('·')}` : '(없음 — §6 소실 의심 명단은 미제출·결석 계열)'}(큐 #210 — 세션 실패는 §6 미제출·결석과 구분)`;
  } else failNote = '직전 완결 세션 블록 부재(큐 #210)';
} catch { /* 부재 시 기본 문구 유지 */ }

// 큐 #195(2026-12-28): §6 직전 정기 회의 원문 파일 존재 감지 — 직전 완결 정기 회의(스프린트 회고·
// 주간 전사회의) 블록에서 ✓로 종료한 직원의 당일 원문(회고=마찰보고-이름·전사회의=주간결과-이름)을
// 점검해 부재·뼈대 잔존('작성 중' 포함) 행을 나열한다. ✗종료분은 #175 소급 절차 대상으로 별도 표기.
// 근거: 12/18 17시 회고 ✓종료 2인(김기획·서카피) 중 원문 완결 0(파일 부재·뼈대 9행 잔존) — 이탈이
// 아니라 이탈 무감지가 상시 구조(직전 회고 12/11은 ✓6=원문6 정합). 행두 앵커(^◀·^▶)는 타임스탬프
// '[N시…]' 행에서 미매치하므로 '] ◀'·'] ▶' 중간 앵커로 블록을 판독한다(#210 구현분과 독립).
let origNote = '직전 정기 회의 원문 점검 불가(scheduler.log 부재 — 큐 #195)';
try {
  const blocks195 = [];
  let cur195 = null;
  for (const l of fs.readFileSync(path.join(ROOT, 'runtime/logs/scheduler.log'), 'utf8').split(/\r?\n/)) {
    const o = l.match(/\] ▶ (.+?) 실행/);
    if (o) { cur195 = { kind: o[1], lines: [] }; continue; }
    if (/\] ◀ /.test(l)) { if (cur195) { cur195.lines.push(l); blocks195.push(cur195); } cur195 = null; continue; }
    if (cur195) cur195.lines.push(l);
  }
  const meet195 = blocks195.reverse().find(b => /회고|전사회의/.test(b.kind));
  if (!meet195) origNote = '직전 정기 회의 블록 부재(큐 #195)';
  else {
    const d195 = (meet195.lines.find(l => /시작 \(\d{4}-\d{2}-\d{2}\)/.test(l)) || '').match(/시작 \((\d{4}-\d{2}-\d{2})\)/)?.[1] || '';
    if (!d195) origNote = '직전 정기 회의 날짜 판독 불가(큐 #195)';
    else {
      const kind195 = meet195.kind.includes('회고') ? '마찰보고' : '주간결과';
      // 뼈대 잔존 판별: 행 전체가 '작성 중'·'〔작성 중〕'인 경우(마찰보고 뼈대 실물 — 12-25 이빌드분)와
      // 필드 라벨(어제/오늘/블로커/근거)의 값이 곧바로 '작성 중'으로 시작하는 경우(섹션 뼈대 — 12-28
      // pm·librarian분). 완결본 본문의 '작성 중' 인용(12-25 박빌드·오운영·김기획 근거 인용문)은 오탐
      // 제외 — 라벨 직후 아닌 문장 중간 등장은 잡지 않는다.
      const bone195 = (t) => t.split(/\r?\n/).some(l => {
        const s = l.trim();
        return /^(작성 중|〔작성 중〕)$/.test(s) || /^(어제|오늘|블로커|근거):[\s〔\[]*작성 중/.test(s);
      });
      const oks195 = [], bads195 = [];
      for (const l of meet195.lines) {
        const m = l.match(/✓ (.+?) \(/);
        if (!m) continue;
        const fp195 = path.join(ROOT, 'meetings/minutes', `${d195}-${kind195}-${m[1]}.md`);
        if (!fs.existsSync(fp195)) bads195.push(`${m[1]}(원문 부재)`);
        else if (bone195(fs.readFileSync(fp195, 'utf8'))) bads195.push(`${m[1]}(뼈대 잔존 — '작성 중')`);
        else oks195.push(m[1]);
      }
      const fails195 = [...new Set(meet195.lines.map(l => l.match(/✗ (.+?) 실패/)?.[1]).filter(Boolean))];
      origNote = `직전 정기 회의(${meet195.kind} ${d195}) ✓종료 ${oks195.length + bads195.length}인 원문 점검 — 잔여 ${bads195.length}건${bads195.length ? `: ${bads195.join('·')}` : '(전원 원문 완결)'}`
        + (fails195.length ? ` · ✗종료 ${fails195.length}건 #175 소급 절차 대상: ${fails195.join('·')}` : '') + '(큐 #195)';
    }
  }
} catch { /* 부재 시 기본 문구 유지 */ }

// ---- 7. 열린 이슈 전문 덤프 (org/issues-open.md — 큐 #81②, 2026-11-18) ----
// 사실 확인 인용용 스냅숏(사규 2·3조 이슈 본문 열람 전제). 배정 정본은 org/assignments.md —
// 이 파일은 정본 아님(gh 쓰기 불능 기간 운용, approvals#11 대기 — 큐 #87 방향과 동일 전제).
let dumpNote = '열린 이슈 덤프 불가(REST 조회 실패 — 큐 #81②)';
if (openList) {
  const dump = [
    '# 열린 이슈 전문 (자동 덤프)',
    '',
    `- 기준 ${ktoday} ${pad(kst.getHours())}:${pad(kst.getMinutes())} KST · open ${openList.length}건 · 무인증 REST per_page=30 상한`,
    '- 사실 확인 인용용 스냅숏 — 배정 정본은 org/assignments.md (runtime/ops-daily-check.mjs §7, 큐 #81②)',
    '',
    ...openList.flatMap(i => [
      '---', '',
      `## #${i.number} ${i.title}`, '',
      `[${(i.labels || []).map(l => l.name).join(',') || '라벨 없음'}] 담당:${i.assignee?.login || '없음'}`, '',
      `${i.body || '(본문 없음)'}`, '',
    ]),
  ].join('\n');
  fs.writeFileSync(path.join(ROOT, 'org/issues-open.md'), dump);
  dumpNote = `열린 이슈 덤프 ${openList.length}건(org/issues-open.md — 큐 #81②)`;
}

// ---- 8. 종합절 오류 감지 + 배정표↔열린 이슈 담당 불일치 (org/proposals.md 큐 #84·#85, 2026-11-18) ----
// #84: 직전 세션 병합본 '## 종합' 절에 오류(401 등)가 남아 있으면 종합 불능으로 보고하고 판정 기한
// (제출일+48시간) 도래 무판정 큐를 나열한다(운영 규칙 3 재실측 근거 — 수동 대조는 §5와 동일 몫).
// #85: 배정 정본(assignments.md 상단 표) 활성 행 담당 ↔ 열린 이슈 assignee('담당:없음' 표기) 대조.
// 큐 #206(2026-12-24): §8 종합절 판독 가드 — 직전 세션 병합본 부재 시 readFileSync ENOENT로 스크립트
// 전체가 크래시해 §5·§6·§8 전체 출력이 소실된다(12-23분 병합본 부재 상태 금일 실행 재현 — Node v22
// ENOENT, 크래시 지점 본 줄). §6 '메인 회의록 부재'(큐 #32 가드)와 동일하게 부재를 출력 1행으로만
// 알린다 — 감지 장치가 감지 대상 부재 확인 없이 읽어 정작 감지가 필요한 날(종합 절 실패 익일)에
// 침묵하는 구조 제거.
const summMissing = sdates.length && !fs.existsSync(path.join(mins, `${sdates.at(-1)}-standup.md`));
const summSec = (!sdates.length || summMissing)
  ? ''
  : (fs.readFileSync(path.join(mins, `${sdates.at(-1)}-standup.md`), 'utf8').split('## 종합')[1] || '');
const summErr = summMissing ? null : /실패|401/.test(summSec);
const props = fs.readFileSync(path.join(ROOT, 'org/proposals.md'), 'utf8');
const dueQ = [];
// 큐 #126(2026-12-02): 상정 목록 정본화 — 태그 나열 행 번호에 제출자·기한 경과일(최고 경과일 우선순위 근거)을
// 병기한다. dueQ(증감 대조용) 형식은 불변 — 병기분은 dueDetail 별도 배열로만 출력한다(cmp 스냅숏 인공물 방지).
const dueDetail = [];
for (const line of props.split(/\r?\n/)) {
  const c = line.split('|').map(s => s.trim());
  // 큐 #137(2026-11-30): 기한칸 선행 날짜 추출 — 주석 병기 기한칸("YYYY-MM-DD(일·무세션 — #121 준용
  // 표기)" 등)도 버킷에 포함한다. 종전 순수 날짜 정규식으로 #122~#136 15행이 dueQ·pendQ 양쪽에서 누락.
  const d = (c[5] || '').match(/\d{4}-\d{2}-\d{2}/);
  // 큐 #77 적용 개시 전제(배정표 2026-12-22 행·운영 규칙 14): 행번호 검증식에 부서 prefix행
  // (lib-3·dev-2 등 `[a-z]+-숫자`) 포함 — 기존 연번 행 매칭 불변(무회귀 재실측 2026-12-23).
  if (!/^([a-z]+-)?\d+$/.test(c[1] || '') || !d || c[6]) continue;
  if (ktoday >= d[0]) {
    dueQ.push(`#${c[1]}`);
    // 큐 #139(2026-12-07): 종점 '요일·시각'과 금일 세션 창구(09:00) 대비 '선행/후행' 병기 — 당일/익일
    // 집행 판단의 근거 데이터를 출력 1행으로 표준화(2026-11-27 마찰보고-서카피 마찰 2). 시각은 기한칸
    // '종점 M/D HH:MM' 병기행만 실측 — 접수 시각 원천이 표에 없는 행은 '시각 미기재'(#104 판정 전 독립 적용).
    const wd = ['일', '월', '화', '수', '목', '금', '토'][new Date(`${d[0]}T00:00:00Z`).getUTCDay()];
    const tm = (c[5] || '').match(/종점\s*\d{1,2}\/\d{1,2}\s*(\d{1,2}:\d{2})/);
    const rel = d[0] < ktoday ? '후행' : d[0] > ktoday ? '선행'
      : tm ? (tm[1].padStart(5, '0') < '09:00' ? '선행' : '후행') : '당일(시각 미기재)';
    // 큐 #170(2026-12-14): 행내 분류 병기 — 안건문 '분류:' 절 첫 문장(28자 초과 시 절단)을 넣어
    // 규칙 3 미발동 사유('판정 시 확정' 등 — 행내 분류)까지 이 태그 인용만으로 증명 가능하게 한다
    // (운영 규칙 10 usage의 정보 정합. dueQ 본형식은 불변 — 스냅숏 대조 호환 유지).
    const cls = (c[2] || '').match(/분류\s*[:：]\s*([^.]+)/);
    const clsTxt = cls ? cls[1].trim().replace(/\s+/g, ' ') : '';
    dueDetail.push(
      `#${c[1]}(${c[3] || '제출자 미기재'}·`
      + `${Math.round((Date.parse(`${ktoday}T00:00:00Z`) - Date.parse(`${d[0]}T00:00:00Z`)) / 86400e3)}일`
      + `·종점 ${d[0].slice(5)}(${wd}) ${tm ? tm[1] : '시각 미기재'}·${rel}`
      + `·${clsTxt ? (clsTxt.length > 28 ? `${clsTxt.slice(0, 28)}…` : clsTxt) : '분류 미기재'})`,
    );
  }
}
// 큐 #96(2026-11-23): 기한 미도래 무판정 행(번호·기한)도 나열해 판정칸 공란 전체를 1회 출력으로
// 제공(일일 수동 보충 폐지 — analyst.md 2026-11-20 조항의 출력 원천).
const pendQ = [];
for (const line of props.split(/\r?\n/)) {
  const c = line.split('|').map(s => s.trim());
  const d = (c[5] || '').match(/\d{4}-\d{2}-\d{2}/); // 큐 #137: 주석 병기 기한칸 선행 날짜 추출
  // 큐 #77 적용 개시 전제(배정표 2026-12-22 행·운영 규칙 14): 행번호 검증식에 부서 prefix행
  // (lib-3·dev-2 등 `[a-z]+-숫자`) 포함 — 기존 연번 행 매칭 불변(무회귀 재실측 2026-12-23).
  if (!/^([a-z]+-)?\d+$/.test(c[1] || '') || !d || c[6]) continue;
  if (ktoday < d[0]) pendQ.push(`#${c[1]}(기한 ${d[0].slice(5)})`);
}
// 큐 #202(2026-12-25, 자체 채택 이행): 검증 대기 '초과 — 미발신' 라벨의 발신 기한(판정일+2영업일 —
// 종점 무세션 시 차기 세션 종점 연장, #121 준용) 경과 행을 제출자와 함께 나열한다 — #36 이행 촉진
// 장치(집계 보고 반복 대비 발신 의무에 기한·감지 부여). 판정일=상태칸 선행 날짜, 제출자=#203 라벨
// 병기(신규 판정분부터) 추출 — 미병기 행은 '미기재'로 나열(기존 행 수정 없음, #191③ 어휘 매핑 방식).
const unNotified = [];
for (const line of waitTable) {
  const c = line.split('|').map(s => s.trim());
  // 어휘 매핑(#191③ 준용 — 기존 행 수정 없음): '초과 — 미발신'·'초과 — 발신 대기' 변형 전부 미발신 상태로 본다.
  if (c.length < 5 || !/초과 — (?:미발신|발신 대기)/.test(c[4] || '')) continue;
  const pd = (c[4].match(/\d{4}-\d{2}-\d{2}/) || [])[0];
  const label = (c[1] || '').length > 24 ? `${c[1].slice(0, 24)}…` : (c[1] || '');
  if (!pd) { unNotified.push(`${label}(판정일 미기재 — 수동 확인)`); continue; }
  let t = Date.parse(`${pd}T00:00:00Z`), n = 0; // 판정일+2영업일(주말 제외), 종점 주말 시 차기 세션 연장
  while (n < 2) { t += 86400e3; const w = new Date(t).getUTCDay(); if (w !== 0 && w !== 6) n += 1; }
  while ([0, 6].includes(new Date(t).getUTCDay())) t += 86400e3;
  const dl = new Date(t).toISOString().slice(0, 10);
  if (ktoday > dl) {
    // 제출자명은 #203 라벨 병기분만 인정 — 기존 서식 문구('제출자 블로커칸 발신 대기' 등)는 오탐 제거.
    let sub = (c[4].match(/초과 — (?:미발신|발신 대기)\(제출자\s*([^,·)]+)/) || [])[1] || '';
    if (/블로커칸|발신|대기|몫/.test(sub)) sub = '';
    sub = sub || '미기재(#203 신규분부터 병기)';
    unNotified.push(`${label}(제출자 ${sub}·기한 ${dl.slice(5)} 경과)`);
  }
}
// 큐 #97②(2026-11-23): approvals #14 상주 표기 '직전 재상신 실행일'(#97①) 경과 탐지 — 주 1회
// 규정(7일) 초과 시 1행. 표기 부재도 1행으로 드러낸다(원천 결측 감지 — ops-env.md §4 '0건=경로 의심' 준용).
const rm = fs.readFileSync(path.join(ROOT, 'org/approvals.md'), 'utf8')
  .match(/직전 재상신 실행일: (\d{4}-\d{2}-\d{2})/);
let resentNote;
if (!rm) resentNote = `직전 재상신 실행일 표기 부재(approvals #14 — 큐 #97②)`;
else {
  const days = Math.round((Date.parse(`${ktoday}T00:00:00Z`) - Date.parse(`${rm[1]}T00:00:00Z`)) / 86400e3);
  resentNote = days > 7
    ? `직전 묶음 재상신 실행일(${rm[1]}) 경과 ${days}일 — 주 1회 규정 초과(큐 #97②)`
    : `직전 재상신 실행일 ${rm[1]}(${days}일 — 규정 내, 큐 #97②)`;
}
// 큐 #191④(2026-12-21): §8 무판정 감소분(전일 스냅숏 대비 소멸 행)의 해소 사유 병기 — #171① 증감
// 분해의 §8 확장. 사후 원천(proposals.md 해당 행)을 읽어 '판정칸 기입(채택 등)'/'폐번(행 부재)'/
// '기타(공란 — 기한·분류 수정 의심)'로 분류한다(집계자 수작업 역추적 폐지 — 12/17 3건·12/18 2건 사례).
const prevDueQ = prevSnap && Array.isArray(prevSnap.dueQ) ? prevSnap.dueQ : null;
const goneDue = prevDueQ ? prevDueQ.filter(x => !dueQ.includes(x)) : [];
const goneWhy = q => {
  const num = q.replace('#', '');
  const row = props.split(/\r?\n/).find(l => (l.split('|').map(s => s.trim())[1] || '') === num);
  if (!row) return `${q} — 폐번(행 부재)`;
  const j = (row.split('|').map(s => s.trim())[6] || '');
  if (j) { const m = j.match(/채택|보류|반려/); return `${q} — 판정칸 기입(${m ? m[0] : '기타 문구'})`; }
  return `${q} — 기타(판정칸 공란 — 기한·분류 수정 의심)`;
};
const goneNote = !prevDueQ ? '§8 무판정 감소분 스냅숏 기준 없음(큐 #191④ 첫 회)'
  : goneDue.length ? `§8 무판정 감소분 ${goneDue.length}건 해소 사유: ${goneDue.map(goneWhy).join(' · ')}(큐 #191④)`
  : '§8 무판정 감소분 0건(직전 실행 대비 — 큐 #191④)';
const synthNote = (sdates.length ? `직전 종합절(${sdates.at(-1)}) ` : '직전 종합절 부재 ')
  + (summMissing ? '병합본 부재 — 종합 절 미실행(큐 #206 가드)' : summErr ? '오류 감지 — 종합 불능' : '오류 없음')
  + `, ` + cmp(`판정 기한 도래 무판정 큐`, dueQ, 'dueQ')
  + `, ${goneNote}`
  + `, ` + cmp(`기한 미도래 무판정 큐`, pendQ, 'pendQ')
  + `, ` + cmp(`검증 대기 #36 미발신 발신 기한 경과`, unNotified, 'unNotified')
  + `, ${resentNote}`;
// 큐 #108①(2026-11-25): '규칙 3 요건 성립(기한 경과+판정칸 공란)' 태그 — dueQ 집합을 자체 채택
// 발동 요건 관점으로 상시 노출한다(종합절 오류 유무와 무관 — #84는 오류 감지 조건부 나열).
// 제출자 발견까지 1~2일 걸리던 규칙 3 발동 지연 처방(2026-11-20 마찰보고 마찰 2).
// 큐 #126(2026-12-02): 나열을 dueDetail(제출자·기한 경과일 병기)로 확장하고 이 태그를 '재인증 후 첫 종합의
// 상정·판정 목록 정본'으로 지정(운영 규칙 10) — 회의록·주간요약 나열은 사본. 채널 불능 과도기에는 각 직원
// 스탠드업 근거 칸이 이 행을 인용한다(usage).
const rule3Note = dueQ.length
  ? `규칙 3 요건 성립(기한 경과+판정칸 공란) ${dueQ.length}건(${dueDetail.join('·')}) — 자체 채택 발동 대상(큐 #108①)·재인증 후 첫 종합 상정 목록 정본(큐 #126)`
  : `규칙 3 요건 성립 0건(큐 #108①)`;
// 큐 #138②(2026-12-07): '판정 시 확정 무판정 최장 경과(행 번호·N영업일)' 상시 노출 — 행내 분류에
// '판정 시 확정'이 있는 무판정 행은 규칙 3 탈출로가 없어 대기가 유일하다(2026-11-27 마찰보고-서카피
// 마찰 1). 이관 경로(#138① — 판정 시 확정 대기) 성립 전까지 최장 경과를 매일 1행으로 드러낸다.
// 영업일 = 기한일 다음 날~금일 평일 수(주말 제외 — 스탠드업 '평일 uniq' 산식 준용).
const bizDays = (from, to) => {
  let n = 0;
  for (let t = Date.parse(`${from}T00:00:00Z`) + 86400e3; t <= Date.parse(`${to}T00:00:00Z`); t += 86400e3) {
    const w = new Date(t).getUTCDay();
    if (w !== 0 && w !== 6) n += 1;
  }
  return n;
};
const deferQ = [];
for (const line of props.split(/\r?\n/)) {
  const c = line.split('|').map(s => s.trim());
  const d = (c[5] || '').match(/\d{4}-\d{2}-\d{2}/); // 큐 #137 준용: 주석 병기 기한칸 선행 날짜
  // 큐 #77 적용 개시 전제(배정표 2026-12-22 행·운영 규칙 14): 행번호 검증식에 부서 prefix행
  // (lib-3·dev-2 등 `[a-z]+-숫자`) 포함 — 기존 연번 행 매칭 불변(무회귀 재실측 2026-12-23).
  if (!/^([a-z]+-)?\d+$/.test(c[1] || '') || !d || c[6]) continue;
  if (ktoday >= d[0] && /판정 시 확정/.test(c[2] || '')) deferQ.push({ n: c[1], b: bizDays(d[0], ktoday) });
}
deferQ.sort((x, y) => y.b - x.b);
const deferNote = deferQ.length
  ? `판정 시 확정 무판정 최장 경과 #${deferQ[0].n}·${deferQ[0].b}영업일(대상 ${deferQ.length}건 — 큐 #138②)`
  : `판정 시 확정 무판정 최장 경과 0건(큐 #138②)`;
// 큐 #131②(2026-11-30)·#143(2026-12-02): 채택(규칙 3 자체 채택 포함) 행의 1세트 기입(운영 규칙 9)
// 역방향 감지 — 판정칸에 '채택' 표기가 있는 행('철회' 문언 행 제외) 중 ① 편입칸이 공란/'미편입'이거나
// ② 갱신 로그('- YYYY-MM-DD:'·'갱신:' 행, #N~#M 범위 확장)에 해당 번호가 0건이거나(#131②) ③ 배정표
// 표 행에 번호가 부재하면(#143①) 나열한다(#122 '로그↔배정표 부재'의 역방향 — 판정칸·배정표 있음 ↔
// 로그·편입칸 부재). #143②: 로그 만족 조건은 이행 문언(자체 채택·이행·완료·집행)과 번호가 같은 행으로
// 한정 — 접수분 로그의 번호만으로는 통과하지 않는다. 로그 접기 연속행(줄바꿈 분산)의 번호는 미집계 한계.
const asgRows = asg.split(/\r?\n/).filter(l => l.startsWith('|')).join('\n'); // #143① 배정표 표 행(#122②와 공유)
const implLogNums = new Set();
for (const line of props.split(/\r?\n/)) {
  if (!/^(?:- \d{4}-\d{2}-\d{2}:|갱신: )/.test(line)) continue;
  if (!/채택|이행|완료|집행/.test(line)) continue; // 큐 #143②: 이행 문언 행만 인정
  // 큐 #77 전제(연관 매처, 2026-12-25): 번호 인식에 부서 prefix행(#lib-3 등) 포함 — 범위(#N~#M)
  // 확장은 양단 prefix 일치(무prefix 포함) 시 숫자부만, 상이 prefix는 양단 등록으로 확장 안 함.
  // 무prefix 범위는 기존 산식과 동일 결과(무회귀 — 실물 2026-12-25 실행 대조).
  for (const m of line.matchAll(/#((?:[a-z]+-)?\d+)(?:~#?((?:[a-z]+-)?\d+))?/g)) {
    const p1 = (m[1].match(/^[a-z]+-/) || [''])[0];
    const p2 = m[2] ? (m[2].match(/^[a-z]+-/) || [''])[0] : p1;
    if (m[2] && p1 === p2) {
      for (let i = Number(m[1].slice(p1.length)); i <= Number(m[2].slice(p2.length)); i += 1) implLogNums.add(p1 + i);
    } else { implLogNums.add(m[1]); if (m[2]) implLogNums.add(m[2]); }
  }
}
const brokenSet = [];
// #143① 보강(동일 세션): 배정표 신용은 '큐 #N' 인접 목록만 인정(#122② 준용 — 진단 목록 등 '#N' 단독
// 인용이 신용으로 집계되는 우회를 막음. 실측: 최초 재실행이 진단 목록 인용으로 일시 0건 관측).
// 로그 조건은 안건 문언대로 이행 문언+'#N' 같은 행 — 접수분 로그의 '자체 채택·이행 선언' 상투문이
// 신용으로 집계되는 한계 남음(감지는 편입칸·배정표 조건이 보완). 운용: 감시 출력의 진단 번호 목록은
// '#' 없이 기재한다(기록이 감시를 무력화하지 않게).
const asgNums = new Set();
// 큐 #77 전제(연관 매처, 2026-12-25): '큐 #N' 인접 목록에 부서 prefix형(#lib-3) 포함 — 인용은 기존
// 관행대로 '#' 요건 유지(무prefix 행은 기존 매칭과 동일 결과 — 무회귀, 실물 2026-12-25 실행 대조).
for (const m of asgRows.matchAll(/큐\s*#((?:[a-z]+-)?\d+(?:\s*[·~]\s*#(?:[a-z]+-)?\d+)*)/g))
  for (const t of m[1].split(/[·~]/)) asgNums.add(t.trim().replace('#', ''));
for (const line of props.split(/\r?\n/)) {
  const c = line.split('|').map(s => s.trim());
  if (!/^([a-z]+-)?\d+$/.test(c[1] || '') || !/채택/.test(c[6] || '') || /철회/.test(c[6] || '')) continue; // 큐 #77 전제: 부서 prefix행 포함
  if (!c[7] || c[7] === '미편입' || !implLogNums.has(c[1]) || !asgNums.has(c[1])) brokenSet.push(`#${c[1]}`);
}
const setNote = brokenSet.length
  ? `채택 행 1세트 기입 미완 ${brokenSet.length}건(${brokenSet.join('·')}) — 운영 규칙 9(큐 #131②·#143)`
  : `채택 행 1세트 기입 미완 0건 — 운영 규칙 9(큐 #131②·#143)`;
// 큐 #122②(2026-11-30): 갱신 로그↔배정 표 정합(정방향 — #131②와 쌍방) — 최근 7일 배정표 갱신 로그
// 행에 '행 신설' 기술이 있는데 표(| 시작 행)에 해당 큐 번호가 부재하면 나열한다. 세션 단절 시
// 파생 기록(로그)만 저장되고 정본(표 행)이 유실된 구조(11/23 #91 사례)를 다음 날 실행에서 발견.
// 번호는 '큐 #N' 인접 목록만 대상 — '10/9 #14 선례' 식 인용('큐' 부재)은 신설 주장이 아니라 제외.
const lostRows = [];
for (const line of asg.split(/\r?\n/)) {
  const dm = line.match(/^- (\d{4}-\d{2}-\d{2}):/);
  if (!dm) continue;
  const days = Math.round((Date.parse(`${ktoday}T00:00:00Z`) - Date.parse(`${dm[1]}T00:00:00Z`)) / 86400e3);
  if (days < 0 || days > 7 || !line.includes('행 신설')) continue;
  const nums = [...line.matchAll(/큐\s*#((?:[a-z]+-)?\d+(?:\s*[·~]\s*#(?:[a-z]+-)?\d+)*)/g)] // 큐 #77 전제: 부서 prefix형 포함
    .flatMap(m => m[1].split(/[·~]/)).map(s => s.trim().replace('#', ''));
  // 큐 #77 전제: 표 부재 검사식도 prefix 행번호(문자 포함)에 맞춘다 — prefix형은 '#' 생략 인용도
  // 표 행(행두 칸)에 존재하면 통과, 무prefix는 기존 '#필수' 요건 유지(무회귀).
  for (const n of nums)
    if (!new RegExp(`${/[a-z]/.test(n) ? '#?' : '#'}${n}(?![0-9])`).test(asgRows)) lostRows.push(`#${n}`);
}
const lostNote = lostRows.length
  ? `갱신 로그 '행 신설'↔배정 표 행 부재 ${lostRows.length}건(${lostRows.join('·')})(큐 #122②)`
  : `갱신 로그 '행 신설'↔배정 표 정합 불일치 0건(최근 7일 — 큐 #122②)`;
// 큐 #116(2026-11-26): '대표 전용 대기 전제 무변경 확인' — approvals #14 등록 팁 대비 미병합
// 증감(행 파싱+merge-base)·APP_REPO 빈값 여부를 매일 자동 실측한다. 근거: 대기 전제 4종(QA 판정·
// APP_REPO·미병합 스택·401)을 매 세션 수동 재실측하는 비용이 값 무변경과 무관하게 상수인 문제
// (2026-11-20-마찰보고-박빌드.md 마찰 3 — 사규 10조). #112(무변동 전제 '소비' 인용)의 원천 출력,
// #92(팁 등록 '의무')와 상이 — 본 행은 등록부 '관찰' 자동화. 파싱 실패·0건도 1행으로 드러낸다
// (ops-env.md §4 '0건=경로 의심' 준용).
const tipRow = fs.readFileSync(path.join(ROOT, 'org/approvals.md'), 'utf8')
  .split(/\r?\n/).find(l => /^\|\s*14\s*\|/.test(l)) || '';
const tipM = tipRow.match(/미병합 (\d+)팁\(([^)]*)\)/);
const tipDecl = tipM ? parseInt(tipM[1], 10) : 0;
// 토큰별 첫 필드만 취한다 — 팁 목록 뒤 주석(', 최장 … — main(…')이 같은 토큰에 붙는 경우(중첩 괄호로
// [^)]* 가 닫는 괄호 앞에서 끊김) 대비. 11/26 실측: 이 가드 없으면 e02e4b5 1팁이 탈락해 7건으로 소진.
const tips = tipM
  ? tipM[2].split('·').map(s => s.trim().split(/[\s,]/)[0]).filter(s => /^[0-9a-f]{7,40}$/.test(s))
  : [];
const unmerged = tips.filter(h => {
  try { execSync(`git merge-base --is-ancestor ${h} HEAD`, GIT_OPT); return false; }
  catch { return true; } // 비종료(미병합)·해시 소실 모두 '미병합'으로 센다
});
let tipNote;
if (!tipM) tipNote = '#14 미병합 팁 행 파싱 불가(형식 변경 의심 — ops-env.md §4 준용)';
else if (tips.length !== tipDecl) tipNote = `#14 미병합 팁 파싱 ${tips.length}건(행 표기 ${tipDecl}팁과 불일치 — 중첩 괄호 등 형식 변경 의심 — ops-env.md §4 준용)`;
else tipNote = cmp(`#14 미병합 팁(등록 ${tips.length} 중 미병합 ${unmerged.length})`, unmerged, 'unmergedTips');
const appRepoNote = env.APP_REPO
  ? 'APP_REPO 값 설정(전제 해소 — 착수 가능)'
  : 'APP_REPO 빈값(무변경)';
const premiseNote = `대표 전용 대기 전제 무변경 확인 — ${tipNote}, ${appRepoNote}(큐 #116)`;
// 큐 #140①(2026-12-07): '발행 대기 전제 무변경 확인' — 발행 대기 산출물(approvals #13)의 전제 3종
// (앱 버전 context.md 버전 행·비공개 테스트 상태 closed-test-next-steps.md 최상단 판정행·approvals #13
// 상태)을 매일 자동 실측한다(#116 '대표 전용 대기 전제'와 동일 구조 — 대상 확장). 무변동 판정은
// 스냅숏(pubPremise) 대비이며 변동·파싱 실패도 1행으로 드러난다(ops-env.md §4 '0건=경로 의심' 준용).
// #140②: content-freshness-check.md §1 차기 갱신 트리거가 이 출력의 변동 시점이다(무변동 출력 인용 갈음).
const ctxVer = fs.readFileSync(path.join(ROOT, 'projects/beads-sort/context.md'), 'utf8')
  .split(/\r?\n/).find(l => /^\|\s*버전\s*\|/.test(l));
const ver = ctxVer ? (ctxVer.split('|')[2] || '').trim() : '(버전 행 파싱 불능)';
const ctsHead = fs.readFileSync(path.join(ROOT, 'projects/beads-sort/closed-test-next-steps.md'), 'utf8')
  .split(/\r?\n/)[0];
const ctsM = ctsHead.match(/\/\s*(\d{4}-\d{2}-\d{2})\s*\/\s*\*\*(\S+?)\*\*/);
const cts = ctsM ? `${ctsM[1]} ${ctsM[2]}행` : `(최상단 판정행 파싱 불능: ${ctsHead.slice(0, 24)}…)`;
const ap13 = fs.readFileSync(path.join(ROOT, 'org/approvals.md'), 'utf8')
  .split(/\r?\n/).find(l => /^\|\s*13\s*\|/.test(l)) || '';
const ap13c = ap13.split('|').map(s => s.trim());
const ap13d = [...ap13c].reverse().find(x => /^\d{4}-\d{2}-\d{2}$/.test(x)) || '';
const ap13s = ap13c.at(-2) || '(공란)';
const ap13Note = !ap13 || !ap13d
  ? 'approvals #13 행 파싱 불능(형식 변경 의심 — ops-env.md §4 준용)'
  : ap13s === '대기'
    ? `approvals #13 대기·무회신 ${Math.round((Date.parse(`${ktoday}T00:00:00Z`) - Date.parse(`${ap13d}T00:00:00Z`)) / 86400e3)}일(상신 ${ap13d})`
    : `approvals #13 상태 변동('${ap13s}' — 상신 ${ap13d})`;
const pubPremise = [`앱 버전 ${ver}`, `비공개 테스트 ${cts}`, ap13Note];
const pubPrev = prevSnap && Array.isArray(prevSnap.pubPremise) ? prevSnap.pubPremise : null;
const pubDiff = pubPrev ? pubPremise.filter((x, i) => pubPrev[i] !== x) : null;
const pubNote = pubDiff === null
  ? `발행 대기 전제 무변경 확인 — ${pubPremise.join(', ')}(스냅숏 기준 없음 — 큐 #140① 첫 회)`
  : pubDiff.length
    ? `발행 대기 전제 변동 감지 — ${pubDiff.join(' / ')}(큐 #140① — content-freshness-check 재검토 대상)`
    : `발행 대기 전제 무변동 — ${pubPremise.join(', ')}(큐 #140①)`;
const assignByN = {}; // 상단 배정 표만 — '## ' 절(검증 대기 등) 도달 시 중단, 분할 행은 활성 행 우선
for (const line of asg.split(/\r?\n/)) {
  if (line.startsWith('## ')) break;
  const c = line.split('|').map(s => s.trim());
  const nm = (c[1] || '').match(/^#(\d+)/);
  if (!nm) continue;
  // 종결 판정은 행 단위 표식만: 완료 조건 칼럼 선두 '종결 —' 또는 상태칸 '종료 처리 승인'.
  // (#8처럼 칼럼 본문에 '하위(1) 종결' 서술이 있는 활성 행의 오탐지 방지 — 11/18 수동 대차 정정)
  const closed = /^종결/.test(c[3] || '') || /종료 처리/.test(c[4] || '');
  if (!assignByN[nm[1]] || (assignByN[nm[1]].closed && !closed)) {
    assignByN[nm[1]] = closed ? { closed } : { name: c[2] || '(담당 공란)', closed };
  }
}
const mismatch = [];
if (openList) {
  for (const g of openList) {
    if (g.assignee) continue; // assignee 있음 — gh 쓰기 확보 전제가 깨져 대상 아님
    const a = assignByN[String(g.number)];
    if (!a) mismatch.push(`#${g.number} 정본 행 부재↔open`);
    else if (a.closed) mismatch.push(`#${g.number} 정본 종결↔open·담당:없음`);
    else mismatch.push(`#${g.number} 정본 ${a.name}↔담당:없음`);
  }
}
// 큐 #130(2026-11-30): §8 담당 불일치(#85) 출력의 구조 분류 — '정본 종결↔open'(이슈 종결 처리는
// gh 쓰기 전제 — approvals#11 대기)과 '정본 담당 기재↔담당:없음'(배정표 헤더 명시 인용본 구조 —
// 정본 기준 정상)은 해소 불가 항목이 매일 '불일치'로 재생산되는 구조 항목이라 1행 요약으로 묶고,
// 실질 불일치(정본 행 부재 등 배정 변경 미반영)만 상세 나열한다(신호/잡음 분리 — #85 이행 후
// 8건이 7영업일 무변동 재생산된 구조. 실질 결함이 같은 8건에 묻히는 것을 방지).
const structMismatch = mismatch.filter(x => x.includes('정본 종결↔open') || /↔담당:없음$/.test(x));
const mismatchReal = mismatch.filter(x => !(x.includes('정본 종결↔open') || /↔담당:없음$/.test(x)));
const assignNote = openList
  ? `배정표↔열린 이슈 담당 불일치(큐 #85) — gh 쓰기 대기·인용본 등 구조 ${structMismatch.length}건(상세 생략) · `
    + cmp('실질 불일치', mismatchReal, 'mismatchReal')
  : '배정표↔열린 이슈 담당 불일치 측정 불능(REST 조회 실패 — 큐 #85)';

// ---- 8b. 마찰보고·주간결과 '다음 세션 큐 접수' 예고 미접수 감지 (org/proposals.md 큐 #98, 2026-11-23) ----
// 직전 영업일(두 보고서 유형 파일이 존재하는 직전 날짜) 보고서에 '(차기|다음|M/D) 세션 … 접수' 예고가
// 있는데 금일 proposals 갱신 로그에 해당 제출자의 접수 행이 없으면 미접수로 출력한다(세션 프롬프트·
// 회고 가동과 무관하게 매 영업일 발동 — #3 상시 루틴에 실린 장치). 예고 판별: 행내 '미접수' 표기
// (#67① 처방 규격 준용 — 제목·인용문의 '다음 세션 큐 접수' 언급은 제외) + '세션' 뒤 6자 이내 '접수'.
// 과거 공약 인용("차기 세션(11/17) 큐 접수한다"(같은 파일:196) 식)은 세션 뒤 날짜 괄호로 6자 초과라
// 제외된다. 한계: 줄바꿈에 걸린 예고 미탐지·병렬 세션 진행 중 인원은 측정 시점 기준 미접수로 출력.
const rptByDate = {};
for (const f of fs.readdirSync(mins)) {
  const rm = f.match(/^(\d{4}-\d{2}-\d{2})-(?:마찰보고|주간결과)-(.+)\.md$/);
  if (!rm || rm[1] >= ktoday) continue;
  (rptByDate[rm[1]] ??= []).push({ who: rm[2].replace(/\.md$/, ''), file: f });
}
const rdates = Object.keys(rptByDate).sort();
let promiseNote;
if (!rdates.length) promiseNote = '마찰보고 예고 미접수 측정 불가(보고서 파일 부재 — 큐 #98)';
else {
  const rd = rdates.at(-1);
  const logToday = props.split(/\r?\n/).filter(l => l.includes(`, ${ktoday} —`) && l.includes('접수'));
  const missWho = [];
  for (const { who, file } of rptByDate[rd]) {
    const promised = fs.readFileSync(path.join(mins, file), 'utf8').split(/\r?\n/).some(l =>
      l.includes('미접수') && /(?:차기|다음|\d{1,2}\/\d{1,2})\s*세션.{0,6}접수/.test(l)
      && !/같은 파일:\d+/.test(l));
    if (promised && !logToday.some(l => l.includes(`갱신: ${who},`))) missWho.push(who);
  }
  promiseNote = missWho.length
    ? `마찰보고 예고 처방 미접수 ${missWho.length}건(${rd} 보고 — ${missWho.join('·')})(큐 #98)`
    : `마찰보고 예고 처방 미접수 0건(${rd} 보고 기준 — 큐 #98)`;
}

// ---- 8c. org 공유 표 행 정합성 감지 (org/assignments.md·org/proposals.md 큐 #189, 2026-12-24) ----
// 배정표 #157행 파손(선두부 절단·후단 #159행 결합 — 유입 32ed89e·12/17 복구 6a53916)이 감지 장치
// 밖에서 발생했다(발견은 이빌드 12/16 근거칸 우연 보고 — 발생~발견 1일 구간 정본 오인). §6 스캔 범위는
// meetings/minutes뿐이라 org/ 공유 표의 부분 절단·행 결합은 발생 시각·발견 계기 모두 알 수 없다.
// 검사 3종: ① 행두 번호 중복(표 블록 내 동일 번호 2행 — 복제·행 결합 패턴. 동시 세션 재부번 경합
// 실측 사례) ② 직전 커밋 대비 행두 번호 소실(절단·행 소실 의심 — 폐번·재부번 공석은 HEAD에도 없어
// 소실로 검출되지 않는다. 행 삭제가 아니라 폐번 표기 관행 덕분에 오탐 없음) ③ 표 행 열 수 불일치
// (헤더 열 수와 다른 데이터 행 — 결합·절단 패턴. 행두 번호 없는 표[배정·검증 대기 표]의 유일 검사).
// 불일치 행은 직전 커밋(HEAD) 대비 drift(신규/만성)를 병기한다 — 발생 시각 추정(#157 재발 방지).
const rowNumOf = (l) => (l.match(/^\|\s*#?([a-z]*-?\d+)\s*\|/) || [])[1];
const rowBlocksOf = (txt) => {
  const blocks = []; let b = null;
  for (const l of (txt || '').split(/\r?\n/)) {
    if (!l.startsWith('|')) { if (b) { blocks.push(b); b = null; } continue; }
    b ??= { width: 0, rows: [] };
    b.rows.push({ l, n: l.split('|').length });
  }
  if (b) blocks.push(b);
  for (const bk of blocks) bk.width = bk.rows[0] ? bk.rows[0].n : 0;
  return blocks;
};
const rowIssues = [];
for (const file of ['org/assignments.md', 'org/proposals.md']) {
  const cur = fs.readFileSync(path.join(ROOT, file), 'utf8');
  let headTxt = null;
  try {
    headTxt = execSync(`git show HEAD:${file}`, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['pipe', 'pipe', 'pipe'] });
  } catch { /* HEAD 판독 불능(초기 클론 직후 등) — drift 미병기로만 동작 */ }
  const headLines = new Set((headTxt || '').split(/\r?\n/));
  const drift = (l) => headTxt === null ? 'drift 미병기' : (headLines.has(l) ? '만성(직전 커밋에도 존재)' : '신규(직전 커밋 대비 변동)');
  for (const bk of rowBlocksOf(cur)) {
    const seenNum = new Map();
    for (const r of bk.rows.slice(2)) { // 헤더·구분자 행 제외
      const num = rowNumOf(r.l);
      if (num) {
        seenNum.set(num, (seenNum.get(num) || 0) + 1);
        if (seenNum.get(num) === 2)
          rowIssues.push(`${file} #${num} 행두 번호 중복(${drift(r.l)})`);
      }
      if (r.n !== bk.width)
        rowIssues.push(`${file} 열 수 ${r.n - bk.width > 0 ? '+' : ''}${r.n - bk.width} 불일치(${drift(r.l)} — ${r.l.slice(0, 36)}…)`);
    }
  }
  if (headTxt !== null) {
    const curNums = new Set(cur.split(/\r?\n/).map(rowNumOf).filter(Boolean));
    for (const n of new Set((headTxt.split(/\r?\n/).map(rowNumOf)).filter(Boolean)))
      if (!curNums.has(n)) rowIssues.push(`${file} #${n} 직전 커밋 대비 소실(절단·행 소실 의심 — 폐번·재부번이면 기록 확인)`);
  }
}
const rowNote = `공유 표 행 정합성(assignments·proposals — 큐 #189) 불일치 ${rowIssues.length}건${rowIssues.length ? ` — ${rowIssues.join(' · ')}` : '(중복·소실·열 수 정합)'}`;

// ---- 8d. 표·갱신 로그 인용 파일 경로 실재 감지 (큐 analyst-1, 2026-12-30) ----
// 12/28 09:00 파편 — QA 판정행·갱신 로그가 인용한 산출물 2건(12/25 마찰보고·12/28 섹션)이 미착률
// (주장은 표·로그에 기입, 실물 부재 — #193 대조는 차세션 몫, #195는 정기 회의 원문만 커버). 정본
// (표·로그)이 인용한 경로를 당일 existsSync 검증해 부재 행을 나열한다. 대상 행: 두 파일의 표 행
// (| 시작 — 배정표·검증 대기 표·큐 표 판정행)·갱신 로그 행('- 20…'/'갱신:' 시작). 파일명 단독 인용은
// 오탐이 커서 '디렉터리/파일.확장자' 패턴 일치분만 검사한다.
const citeMissing = [];
{
  const CITE = /[A-Za-z0-9_\/.\-가-힣]+\/[A-Za-z0-9_\/.\-가-힣]+\.(?:md|json|mjs|cjs|kts|txt)/g;
  const seenCite = new Set();
  for (const file of ['org/assignments.md', 'org/proposals.md']) {
    fs.readFileSync(path.join(ROOT, file), 'utf8').split(/\r?\n/).forEach((l, i) => {
      if (!l.startsWith('|') && !/^갱신[:：]/.test(l) && !/^- 20\d{2}-/.test(l)) return;
      for (const m of l.match(CITE) || []) {
        if (m.includes('YYYY-')) continue; // 양식 자리표시자 경로는 실물 인용 아님
        if (m.startsWith('-')) continue; // 명령 플래그 접속 오탐 제외(2026-12-31 보완 — 'git show … --stat/analyst.md'형, 경로는 '-'로 시작하지 않는다)
        const k = `${file}:${i + 1}:${m}`;
        if (seenCite.has(k) || fs.existsSync(path.join(ROOT, m))) continue;
        seenCite.add(k);
        citeMissing.push(`${file}:${i + 1} ${m}`);
      }
    });
  }
}
const citeNote = `표·로그 인용 경로 실재(큐 analyst-1) 부재 ${citeMissing.length}건${citeMissing.length ? ` — ${citeMissing.slice(0, 6).join(' · ')}${citeMissing.length > 6 ? ' …' : ''}` : ''}`;

// ---- 출력 (일지 묶음 행 실측 근거 양식) + 스냅숏 기록(큐 #99) ----
fs.writeFileSync(snapFile, JSON.stringify({
  date: ktoday,
  over, bad: badState, dueQ, pendQ, unmergedTips: unmerged,
  sec6Defects: kept6, // 큐 #129: 결함 시그니처(날짜+유형+이름) → 최초 감지일(해소 시 소거). 큐 #157②: 창 이탈 미해소도 보존
  // REST 실패 시 mismatchReal=[]는 측정 부재 — 스냅숏은 직전 실측값을 유지(다음 실행 대비 보존)
  mismatchReal: openList ? mismatchReal : (prevSnap && Array.isArray(prevSnap.mismatchReal) ? prevSnap.mismatchReal : []),
  pubPremise, // 큐 #140①: 발행 대기 전제 3종(무변동 판정용 — 문자열 순서 고정)
}));
console.log(`${stamp} 실측: inbox/pending ${inboxNote}, ${commitNote}, console-input.md 붙여넣기 칸 ${consoleNote}, ${restNote}, ${waitNote}, ${freshNote}, ${badNote}, ${standupNote}, ${weeklyNote}, ${trackNote}, ${dumpNote}, ${synthNote}, ${rule3Note}, ${deferNote}, ${setNote}, ${lostNote}, ${failNote}, ${origNote}, ${assignNote}, ${rowNote}, ${citeNote}, ${premiseNote}, ${pubNote}, ${promiseNote}`);
