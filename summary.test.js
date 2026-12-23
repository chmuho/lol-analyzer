const test = require('node:test');
const assert = require('node:assert/strict');
const { buildRecentSummary, countOpeningStreak } = require('./server');
const game = (win, id = 'Ahri', position = 'MIDDLE') => ({
  win, champ: { id }, position, k: 4, d: 2, a: 6
});

test('누락된 경기와 패배를 구분한다', () => {
  const stats = buildRecentSummary([game(true), null, game(false)]);
  assert.deepEqual([stats.count, stats.winRate, stats.losses], [2, 50, 1]);
});
test('경기 기록이 없으면 통계와 연승을 초기화한다', () => {
  const stats = buildRecentSummary([null]);
  assert.equal(stats.mostPlayed, null);
  assert.equal(stats.count, 0);
  assert.equal(stats.streak.type, 'none');
});
test('최근부터 같은 승패가 이어진 구간을 센다', () => {
  const result = countOpeningStreak([game(false), game(false), game(true)]);
  assert.equal(result.count, 2);
  assert.equal(result.type, 'loss');
});
test('챔피언별 승률과 포지션별 비중을 따로 구한다', () => {
  const stats = buildRecentSummary([game(true), game(false), game(true, 'Ashe', 'BOTTOM')]);
  assert.equal(stats.mostPlayed.id, 'Ahri');
  assert.equal(stats.mostPlayed.winRate, 50);
  assert.equal(stats.positionStats[0].pickRate, 67);
  assert.equal(stats.avgKda, 5);
});
test('데스가 없는 경기도 유한한 KDA로 표시한다', () => {
  assert.equal(buildRecentSummary([{...game(true), d:0}]).avgKda,10);
});
