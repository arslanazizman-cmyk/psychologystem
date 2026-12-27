import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDescriptiveStats,
  computePearsonCorrelation,
  computeIndependentTTest,
  computeCronbachAlpha,
  parseNumberList,
  parseMatrixRows,
} from './psychStats';

test('parseNumberList handles spaces, commas, and ignores invalid tokens', () => {
  assert.deepEqual(parseNumberList('10, 20; 30  foo 40.5'), [10, 20, 30, 40.5]);
});

test('computeDescriptiveStats returns accurate mean, median, and sample SD', () => {
  const res = computeDescriptiveStats([2, 4, 4, 4, 5, 5, 7, 9]);
  assert.ok(res);
  assert.equal(res.count, 8);
  assert.equal(res.mean, 5);
  assert.equal(res.median, 4.5);
  assert.equal(res.min, 2);
  assert.equal(res.max, 9);
  assert.equal(res.range, 7);
  assert.ok(Math.abs(res.sdSample - 2.13809) < 0.001);
});

test('computePearsonCorrelation detects strong positive correlation', () => {
  const res = computePearsonCorrelation([1, 2, 3, 4, 5], [2, 4, 6, 8, 10]);
  assert.ok(res);
  assert.ok(Math.abs(res.r - 1) < 1e-9);
  assert.match(res.strengthLabel, /Strong/);
});

test('computeIndependentTTest computes t, df, and Cohen d', () => {
  const res = computeIndependentTTest([18, 20, 21, 19, 22], [12, 13, 14, 15, 11]);
  assert.ok(res);
  assert.equal(res.df, 8);
  assert.ok(res.tValue > 5);
  assert.match(res.effectLabel, /Large/);
});

test('computeCronbachAlpha returns acceptable-to-excellent reliability for consistent items', () => {
  const matrix = parseMatrixRows('5 5 5 4\n4 4 4 5\n2 2 1 2\n1 1 2 1\n3 3 3 3');
  const res = computeCronbachAlpha(matrix);
  assert.ok(res);
  assert.equal(res.items, 4);
  assert.equal(res.respondents, 5);
  assert.ok(res.alpha > 0.9);
});
