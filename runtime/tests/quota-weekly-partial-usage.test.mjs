// 큐 analyst-2 자체 채택 이행(2026-12-31): 부분 성공 세션 쿼터 기록 — meeting.mjs 중단 조건(code 1
// 종료) 블록이 ✓ 확정 직원분 '호출 사용량' 행을 남기고, quota-weekly.mjs 파서가 이를 완결(code 0)과
// 구분해 집계한다. 두 스크립트 모두 import 시 전체 실행 구조라 소스에서 대상 행·정규식을 추출해
// 실측한다(소스 텍스트 검증 — 큐 #91·#211 이행 방식 준용). 재현 재료: W19 확정 0세션·기준선 대비 -63
// (전부 미계상 — 6세션 종료 code 1·usage 행 부재, 12/29 W19 마감 노트).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const mSrc = fs.readFileSync(new URL('../meeting.mjs', import.meta.url), 'utf8');
const qSrc = fs.readFileSync(new URL('../quota-weekly.mjs', import.meta.url), 'utf8');

test('① meeting.mjs 중단 블록 — usage 행이 exit(1) 앞에 존재', () => {
  const mLines = mSrc.split(/\r?\n/);
  const abortIdx = mLines.findIndex(l => l.includes('reports.length - ok.length >= 3'));
  const usageIdx = mLines.findIndex(l => /중단\(부분 성공 \$\{ok\.length\}\/\$\{reports\.length\}\)\. 호출 사용량:/.test(l));
  const exitIdx = mLines.findIndex(l => l.trim() === 'process.exit(1);');
  assert.ok(abortIdx >= 0 && usageIdx >= 0, '중단 블록에 부분 성공 usage 로그 행이 있어야 한다');
  assert.ok(exitIdx > usageIdx && usageIdx > abortIdx, '로그 행은 중단 조건 내·exit(1) 앞이어야 한다(기록 후 종료)');
});

test('② quota-weekly 파서 — 중단 라벨 매칭·partial 분해', () => {
  const dRe = qSrc.split(/\r?\n/).find(l => l.includes('중단\\(부분 성공 (\\d+)\\/(\\d+)\\)\\. 호출 사용량: (\\{.*\\})'));
  assert.ok(dRe, '중단 라벨 파서 정규식 행이 소스에 있어야 한다');
  const body = dRe.slice(dRe.indexOf('/') + 1, dRe.lastIndexOf('/'));
  const d = '[9시 15분 25초]   중단(부분 성공 6/8). 호출 사용량: {"정지표":1,"이빌드":1}'.match(new RegExp(body));
  assert.ok(d, '중단 라벨 행이 매칭되어야 한다');
  assert.equal(d[1], '6');
  assert.equal(d[2], '8');
  assert.deepEqual(JSON.parse(d[3]), { '정지표': 1, '이빌드': 1 });
});

test('③ 회귀 — 기존 완결 라벨 매칭 유지·부분 성공집계 출력 행 존재', () => {
  const cRe = qSrc.split(/\r?\n/).find(l => l.includes('완료\\. 호출 사용량: (\\{.*\\})'));
  assert.ok(cRe, '기존 완결 라벨 파서 정규식이 잔존해야 한다');
  const body = cRe.slice(cRe.indexOf('/') + 1, cRe.lastIndexOf('/'));
  assert.ok('[9시 6분 6초] 완료. 호출 사용량: {"a":9}'.match(new RegExp(body)), '기존 세션 로그 행 회귀');
  assert.ok(qSrc.includes('sessions_partial'), '부분 성공 별도 출력 행이 있어야 한다(3양상 병용)');
});
