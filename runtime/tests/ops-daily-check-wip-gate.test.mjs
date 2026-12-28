// 큐 #211 자체 채택 이행(2026-12-28): §6 뼈대 잔존 감지 게이트 보조 조건 — annotation 부재
// 파일도 칸 라인 값부 전체가 〔작성 중〕형 괄호 마커면 탐지한다. 스크립트는 import 시 전체
// 실행되는 구조라 소스에서 보조 조건 정규식을 추출해 실측한다(소스 텍스트 검증 — 큐 #91 이행
// 방식 준용). 재현 재료: 12-23 박빌드 파편 원본(git 450f506 — '오늘: 〔작성 중 — 세션 말 실적으로
// 갱신〕'·'블로커: 〔작성 중〕', 개설 각주에는 뼈대/§3 14번 문구 부재로 기존 게이트 미탐지).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = fs.readFileSync(new URL('../ops-daily-check.mjs', import.meta.url), 'utf8');
const line = src.split(/\r?\n/).find(l => l.includes('작성 중[^〕]*〕'));
assert.ok(line, '§6 보조 조건 정규식(值部 전체 〔작성 중〕 마커) 행이 소스에 있어야 한다');
const body = line.slice(line.indexOf('/') + 1, line.lastIndexOf('/'));
const whole = new RegExp(body, 'm');

test('① 450f506 파편 상태 탐지 — 값부 전체 마커(annotation 부재)', () => {
  // 실물 전사(git show 450f506:meetings/minutes/2026-12-23-standup-dev-박빌드.md 13-14행)
  assert.equal(whole.test('오늘: 〔작성 중 — 세션 말 실적으로 갱신〕'), true);
  assert.equal(whole.test('블로커: 〔작성 중〕'), true);
  // 값부 전체 마커가 1칸이라도 있으면 게이트가 열린다 — 어제 칸은 실측값이어도 무방
  assert.equal(whole.test('어제: (12/22 스탠드업 ✓) 섹션 제출 완료\n오늘: 〔작성 중〕'), true);
});

test('② 기존 게이트 회귀 — 문구형 게이트는 보조 조건 추가로 닫히지 않는다', () => {
  // 기존 게이트 정규식(뼈대 선언/§3 14번)이 소스에 그대로 잔존하는지 확인(탐지분 잔존 전제)
  assert.ok(src.includes('뼈대\\s*선[작행]|§3 14번'), '기존 게이트 정규식 잔존 필요');
  // 평문형 '작성 중'(남기록 12/23분 계열)은 칸 라인 검사에서 계속 매칭된다 — inner 조정 없음
  const inner = src.split(/\r?\n/).find(l => l.includes('wip.push(h2)'));
  assert.ok(inner && inner.includes('작성 중'), '칸 라인 평문 매칭 조건 잔존 필요');
});

test('③ 문장 중간 인용형 미탐지 — 오탐 변별(#166 우려 유지)', () => {
  assert.equal(whole.test("오늘: 가이드 §3 14번 '작성 중' 문구 인용 보고"), false);
  assert.equal(whole.test('블로커: 작업 잔존 〔작성 중〕 표기 검토'), false); // 값부 일부만 마커
  assert.equal(whole.test('어제: 섹션 제출·재합성 실측(근거칸 인용)'), false);
});
