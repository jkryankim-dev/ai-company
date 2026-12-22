// 회의 실행기.  사용법: node runtime/meeting.mjs standup | allhands | retro
import fs from 'node:fs';
import { loadOrg, systemFor, log, p, today, env } from './lib/core.mjs';
import { ask, usage } from './lib/engine.mjs';
import { say, announce } from './lib/discord.mjs';

const KIND = process.argv[2] || 'standup';

const SPEC = {
  standup: {
    title: '데일리 스탠드업',
    // 큐 #108②(2026-11-25): '본인 제출 큐 기한 경과 무판정' 문항 — 자체 채택 발동을 직원별 수집
    // 지시에서 발견하는 경로(종합 digest는 판정 채널 401 시 작동 불능이라 발견 주체를 직원으로).
    // 큐 #125(2026-11-30): '본인 제출' 범위 정의(제출자 열 전수) + '전수 N건 중 공란 M건' 건수 병기.
    // 큐 #127(2026-11-30): 기록관 한정 §6 감지 잔여 확인 — 탐지→편입 의무자(기록관) 연결.
    // 큐 #124(2026-11-30): 동 문항의 무변동 사유는 '전일과 동일(날짜 인용)' 갈음 — 일일 전문 재기입
    // 폐지(변동 시에만 전문. #112 준용 확장).
// 큐 #128(2026-11-30): 섹션 파일 '제출' 지시 주입 — §1 규격은 가이드 문서에만 있어 세션 입력에
// 주입되지 않았다(프롬프트에 없는 의무는 수행되지 않는다 — ADR 0012 구조, 제출 버전).
// 큐 #148(2026-12-09): 세션 종료 직전 '당일 의무 자가 점검' 문항 — 제출 지시(#128)는 세션 초반
// 프롬프트로만 작동하고 종료 시점 점검이 없어 12/2 세션은 큐 이행에 몫을 소진해 섹션·루틴 전부
// 미실행(발견은 12/7 §6 탐지까지 3영업일+주말 지연 — 종료 시점 예방 문항).
// 큐 #177(2026-12-17): 동 문항 전수 재실측의 §8 출력 인용 갈음 — 가이드 §3 10번 단서와 동일 요건.
// 401 구간에는 판정 도착이 구조적으로 0이라 변동 성분 부재, §8이 매일 동일 대상을 기계 출력(#138②·#139).
// 큐 #192(2026-12-22): 갈음 '동일 행 세트' 비교 단위 본인 제출 행 한정 — 원안 비교 단위가 §8 출력 전체라
// 타인 접수 1건에 갈음 발동이 차단된다(#177 적용 2일차 재발 — 12/18 근거칸).
// 큐 #178(2026-12-17): 자가 점검 문항에 '금일 채택·이행분 1세트 기입' 추가 — 구현 완료 후 세트 기입을
// 세션 말로 미루면 절단 시 다음 세션으로 이월(12/16 본인 세션 사례: #178 채택 선언만 잔존).
// 큐 #165(2026-12-18 이행): '직전 본인 주간결과 이행 잔여' 문항 — 이행 약속이 주 1회 문서에만 존재해
// 회수 선언이 증발한다(2026-12-07 주간결과 '이번 주 제안 2'가 12월 세션 5회 연속 미실행).
    collect: `담당 중인 일의 상태를 확인하고 스탠드업 보고를 작성하라.
형식은 사규 5조를 따른다 (어제 / 오늘 / 블로커, 각 1줄).
아직 배정된 이슈가 없으면 "오늘"에 네가 먼저 시작할 수 있는 일을 스스로 제안하라.
본인 제출 큐 안건(org/proposals.md 큐 표 제출자 열 기준 전수 — 직전 제출분 아님) 중 기한 경과·판정칸 공란이 있으면 "전수 N건 중 공란 M건" 건수와 함께 자체 채택(또는 미발동 사유)을 "오늘" 칸에 기재하라(큐 #108②·#125).
그 사유가 전일 보고와 무변동이면 "전일과 동일(날짜 인용)"로 갈음하고, 변동(판정 도착·분류 개정·기한 변동) 시에만 전문을 기입하라(큐 #124).
동 문항의 전수 재실측은 당일 ops-daily-check §8 출력이 직전 제출분과 동일 행 세트·경과 +N영업일 정상 증가일 때 그 출력 인용 1행으로 갈음할 수 있다(판정 도착·신규 접수·분류·기한 변동 시 전수 실측 복귀 — 가이드 §3 10번 단서, 큐 #177). 세트 비교는 본인 제출 행 기준으로 판정하며, 타인 제출 행의 신규 접수·기한 경과 개시·판정 도착은 세트 변동으로 보지 않는다(큐 #192).
직전 본인 주간결과(주간 전사회의)에 미완·이월 제안 잔여가 있으면 그 큐 번호와 금일 회수 여부를 "오늘" 칸에 기재하라(잔여 없으면 "없음" — 큐 #165).
작성한 보고를 당일 섹션 파일(가이드 §1 규격 — meetings/minutes/YYYY-MM-DD-standup-{부서 또는 이름}.md)로 제출하라. 병합은 종합자 몫(큐 #128).
기록관(남기록)은 ops-daily-check §6 병합본 공란·역방향 탐지 잔여도 확인하고 잔여 시 원문 경로·편입 예정일을 "오늘" 칸에 기입하라(큐 #127).
세션을 끝내기 전에 당일 의무 자가 점검을 하라 — 본인 당일 섹션 파일 제출 여부·#3 상시 루틴(해당자) 이행 여부·금일 채택·이행분 1세트 기입(운영 규칙 9 — 판정칸 이행 완료·편입칸·배정표 반나절 행·갱신 로그) 완료 여부를 확인하고 미이행이면 종료 전에 실행하라(큐 #148·#178).
3줄을 넘기지 마라.`,
    digest: `오늘자 스탠드업 보고다.
1) 오늘 회사 전체가 무엇을 하는지 5줄 요약
2) 24시간 넘은 블로커 표시
3) 충돌하거나 중복된 작업 지적
4) 대표 승인이 필요한 항목 (없으면 "없음")
5) org/proposals.md에서 금일 기한 도래(판정 기한 ≤ 오늘) 제안을 채택/기각/보류로 판정하고
   한 줄 사유를 적어라 (해당 없으면 "없음")
6) decisions/README.md 운영 규칙에 따라 판정 대기 ADR과 org/proposals.md 미편입 채택건 중
   판정 대기 7일을 초과한 것은 전부 상정하고 건별 처리 여부를 적어라 (해당 없으면 "없음")
7) 직전 묶음 재상신 실행일로부터 7일 이상 경과했으면 금일 종합에서 대표 전용 무회신
   항목 묶음 재상신을 집행하고 실행일을 기록하라 (미경과·금일 실행 시 "해당 없음")
8) approvals.md 값 대기 행(실행주체 '대표 전용'·상태 '대기') 중 전제 불변 항목을 종합 '상시 대기' 절에
   묶어 게시하고 일일 스탠드업 '오늘' 칸 집계에서 제외하라. 재실측은 주 1회로 축소한다 (해당 없으면 "없음")
원본을 옮기지 말고 압축하라. 14줄 이내.`,
  },
  allhands: {
    title: '주간 전사회의',
    collect: `지난 7일간의 결과를 정리하라.
형식:
완료: (한 줄씩)
미완: (이유 포함)
이번 주 제안: (2개, 각 한 줄)
필요한 결정: (다른 부서나 대표의 결정이 필요한 것)
변명을 쓰지 마라. 안 된 것은 안 됐다고 쓴다.`,
    digest: `지난주 부서별 보고다.
이번 주 우선순위 3개를 정하고, **하지 않을 일**도 명시하라.
부서 간 요청이 충돌하는 지점을 반드시 찾아내라.
대표 브리핑 형식으로 15줄 이내.`,
  },
  retro: {
    title: '스프린트 회고',
    collect: `이번 주 네가 겪은 마찰을 3개 이하로 적어라.
사람(대표)을 탓하지 말고 프로세스를 지목하라.
형식: 무슨 일이 있었나 / 왜 막혔나 / 무엇을 바꾸면 되나
처방(무엇을 바꾸면 되나)마다 큐 번호를 붙여라(접수 전 '미접수' 표기).
잘된 일은 쓰지 마라.`,
    digest: `이번 주 수집된 마찰이다.
다음 중 하나로 결론지어라.
A) 사규 조항 추가·수정 — 구체적 문구 제시
B) 이슈 템플릿·회의 스크립트 수정
C) 조치 불필요 — 이유 명시
개정안은 최대 2건. 매주 사규가 늘어나면 아무도 안 읽는다.
decisions/ 상태줄이 '초안(종합 판정 대기)'인 ADR과 org/proposals.md 행내 분류 '판정 시 확정' 큐 행은 이번 회고에서 판정해 상태를 확정하라 (해당 없으면 "없음").
직전 회고 마찰보고 처방 중 큐 접수('미접수' 포함)·판정이 미완인 목록을 전부 상정하고 상태를 적어라 (해당 없으면 "없음").
배정표 '검증 대기' 표에서 48시간 상한 경과 후에도 판정이 없는 항목(QA 판정 지연)을 전부 상정하고 상태를 적어라 (해당 없으면 "없음").`,
  },
};

const spec = SPEC[KIND];
if (!spec) { console.error(`알 수 없는 회의: ${KIND}`); process.exit(1); }

// --- 회사 현황 (GitHub 이슈) ---
async function context() {
  const m = (env.GITHUB_REPO || '').match(/([\w.-]+)\/([\w.-]+?)(?:\.git)?$/);
  if (!m) return '(레포 정보 없음)';
  try {
    const r = await fetch(`https://api.github.com/repos/${m[1]}/${m[2]}/issues?state=open&per_page=30`, {
      headers: { 'User-Agent': 'doore', Accept: 'application/vnd.github+json' },
    });
    if (!r.ok) return '(이슈 조회 불가 — private 레포이거나 인증 필요)';
    const issues = (await r.json()).filter(i => !i.pull_request);
    if (!issues.length) return '(열린 이슈 없음 — 아직 배정된 일이 없다)';
    // 큐 #81①(2026-11-18 자체 채택): 이슈 본문 첫 10줄 주입 — 사규 2·3조의 목적·완료 조건·검증 방법 열람 전제.
    return issues.map(i => {
      const body = (i.body || '').split(/\r?\n/).slice(0, 10).join('\n').trim();
      return `#${i.number} ${i.title} [${(i.labels || []).map(l => l.name).join(',')}] 담당:${i.assignee?.login || '없음'}${body ? `\n${body}` : ''}`;
    }).join('\n\n');
  } catch { return '(이슈 조회 실패)'; }
}

const staff = loadOrg();
const boss  = staff.find(s => s.id === 'chief_of_staff');
const crew  = staff.filter(s => s.id !== 'chief_of_staff');
const ctx   = await context();

log(`${spec.title} 시작 (${today()})`);

// 1단계 — 수집 (병렬, 서로의 답을 보지 않는다)
const reports = await Promise.all(crew.map(async s => {
  const r = await ask(s, systemFor(s), `# 현재 열린 이슈\n${ctx}\n\n# 사실 확인 의무\n답하기 전에 관련 파일을 직접 읽어라 (사규 12조). 수치는 저장소의 실측값을 쓰고 출처를 밝혀라.\n\n# 지시\n${spec.collect}`);
  return { s, text: r.text, ok: r.ok };
}));
const ok = reports.filter(r => r.ok);

for (const r of ok) await say(KIND === 'standup' ? '스탠드업' : '전사공지', r.s, r.text);

// 중단 조건 — 3명 이상 실패하면 종합을 건너뛴다 (쿼터 낭비 방지)
if (reports.length - ok.length >= 3) {
  await announce('전사공지', `⚠️ ${spec.title} 중단 — 직원 ${reports.length - ok.length}명 응답 실패. 종합 단계를 건너뜁니다.`);
  process.exit(1);
}

// 2단계 — 종합 (Claude 1회)
const digest = ok.map(r => `## ${r.s.name} (${r.s.title})\n${r.text}`).join('\n\n');
const sum = await ask(boss, systemFor(boss), `# ${spec.title}\n\n${digest}\n\n# 지시\n${spec.digest}`);

if (sum.ok) {
  await say('전사공지', boss, `**${spec.title} 종합 (${today()})**\n${sum.text}`);
  if (/승인|결정 필요|대표/.test(sum.text)) await say('대표실', boss, `**${spec.title}에서 올라온 건**\n${sum.text}`);
}

// 3단계 — 기록
fs.mkdirSync(p('meetings', 'minutes'), { recursive: true });
fs.writeFileSync(p('meetings', 'minutes', `${today()}-${KIND}.md`),
  `# ${spec.title} (${today()})\n\n## 현황\n\`\`\`\n${ctx}\n\`\`\`\n\n## 부서별 보고\n\n${digest}\n\n## 종합\n\n${sum.ok ? sum.text : '(실패: ' + sum.error + ')'}\n`);

// 큐 #94(2026-11-23): 세션 종료 요약에 '종합 절' 상태 노출. 판정 N건 = proposals 큐 표 무판정 행 중
// 판정 기한(제출일+48시간)이 금일 도래한 건수(종합 성공 시 종합자 판정 반영 후 잔여 ≈ 0, 실패(401 등) 시
// 적체가 그대로 노출 — '세션 정상'과 '판정 채널 사망'의 동시 참 해소). 종합 양 경로 실패 시 종료 코드도
// 0이 아니다(scheduler 종료 행 전파 — 소비자는 로그 1행뿐, 재시도 로직 없음).
const props94 = fs.readFileSync(p('org', 'proposals.md'), 'utf8');
const t94 = today();
let dueN94 = 0;
for (const line of props94.split(/\r?\n/)) {
  const c = line.split('|').map(s => s.trim());
  if (/^\d+$/.test(c[1] || '') && /^\d{4}-\d{2}-\d{2}$/.test(c[5] || '') && !c[6] && t94 >= c[5]) dueN94++;
}
log(`종합 절: ${sum.ok ? '성공' : `실패(${sum.error || '요약 생성 불능'})`} — 판정 기한 도래 무판정 ${dueN94}건`);
log('완료. 호출 사용량:', JSON.stringify(usage()));
if (!sum.ok) process.exit(2);
