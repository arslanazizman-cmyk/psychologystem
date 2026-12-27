export interface DescriptiveStatsResult {
  count: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  range: number;
  varianceSample: number;
  sdSample: number;
  seMean: number;
}

export interface PearsonResult {
  n: number;
  r: number;
  rSquared: number;
  strengthLabel: string;
}

export interface IndependentTTestResult {
  n1: number;
  n2: number;
  mean1: number;
  mean2: number;
  meanDiff: number;
  sd1: number;
  sd2: number;
  tValue: number;
  df: number;
  cohensD: number;
  effectLabel: string;
}

export interface CronbachResult {
  items: number;
  respondents: number;
  alpha: number;
  interpretation: string;
}

export function parseNumberList(raw: string): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 0)
    .map((token) => Number(token))
    .filter((num) => Number.isFinite(num));
}

export function computeDescriptiveStats(values: number[]): DescriptiveStatsResult | null {
  if (values.length < 2) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const min = sorted[0];
  const max = sorted[count - 1];
  const sumSqDiff = sorted.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  const varianceSample = sumSqDiff / (count - 1);
  const sdSample = Math.sqrt(varianceSample);
  const seMean = sdSample / Math.sqrt(count);
  return {
    count,
    mean,
    median,
    min,
    max,
    range: max - min,
    varianceSample,
    sdSample,
    seMean,
  };
}

export function computePearsonCorrelation(x: number[], y: number[]): PearsonResult | null {
  const n = Math.min(x.length, y.length);
  if (n < 3) return null;
  const xs = x.slice(0, n);
  const ys = y.slice(0, n);
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;

  let numerator = 0;
  let denomX = 0;
  let denomY = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    numerator += dx * dy;
    denomX += dx * dx;
    denomY += dy * dy;
  }
  const denom = Math.sqrt(denomX * denomY);
  if (denom === 0) return null;
  const r = numerator / denom;
  const absR = Math.abs(r);
  let strengthLabel = 'Negligible association';
  if (absR >= 0.7) strengthLabel = 'Strong correlation';
  else if (absR >= 0.4) strengthLabel = 'Moderate correlation';
  else if (absR >= 0.2) strengthLabel = 'Weak correlation';
  return {
    n,
    r,
    rSquared: r * r,
    strengthLabel: `${strengthLabel} (${r >= 0 ? 'positive' : 'negative'})`,
  };
}

export function computeIndependentTTest(
  group1: number[],
  group2: number[],
): IndependentTTestResult | null {
  if (group1.length < 2 || group2.length < 2) return null;
  const stats1 = computeDescriptiveStats(group1);
  const stats2 = computeDescriptiveStats(group2);
  if (!stats1 || !stats2) return null;

  const df = stats1.count + stats2.count - 2;
  const pooledVar =
    ((stats1.count - 1) * stats1.varianceSample + (stats2.count - 1) * stats2.varianceSample) /
    df;
  const pooledSd = Math.sqrt(pooledVar);
  if (pooledSd === 0) return null;

  const seDiff = pooledSd * Math.sqrt(1 / stats1.count + 1 / stats2.count);
  const meanDiff = stats1.mean - stats2.mean;
  const tValue = meanDiff / seDiff;
  const cohensD = meanDiff / pooledSd;
  const absD = Math.abs(cohensD);
  let effectLabel = 'Trivial effect size';
  if (absD >= 0.8) effectLabel = 'Large effect size';
  else if (absD >= 0.5) effectLabel = 'Medium effect size';
  else if (absD >= 0.2) effectLabel = 'Small effect size';

  return {
    n1: stats1.count,
    n2: stats2.count,
    mean1: stats1.mean,
    mean2: stats2.mean,
    meanDiff,
    sd1: stats1.sdSample,
    sd2: stats2.sdSample,
    tValue,
    df,
    cohensD,
    effectLabel,
  };
}

export function computeCronbachAlpha(matrix: number[][]): CronbachResult | null {
  const respondents = matrix.length;
  if (respondents < 3) return null;
  const items = matrix[0]?.length ?? 0;
  if (items < 2) return null;
  if (matrix.some((row) => row.length !== items)) return null;

  let sumItemVariances = 0;
  for (let col = 0; col < items; col++) {
    const colValues = matrix.map((row) => row[col]);
    const stats = computeDescriptiveStats(colValues);
    if (!stats) return null;
    sumItemVariances += stats.varianceSample;
  }

  const totalScores = matrix.map((row) => row.reduce((a, b) => a + b, 0));
  const totalStats = computeDescriptiveStats(totalScores);
  if (!totalStats || totalStats.varianceSample === 0) return null;

  const alpha = (items / (items - 1)) * (1 - sumItemVariances / totalStats.varianceSample);
  let interpretation = 'Unacceptable internal consistency';
  if (alpha >= 0.9) interpretation = 'Excellent internal consistency';
  else if (alpha >= 0.8) interpretation = 'Good internal consistency';
  else if (alpha >= 0.7) interpretation = 'Acceptable internal consistency';
  else if (alpha >= 0.6) interpretation = 'Questionable internal consistency';
  else if (alpha >= 0.5) interpretation = 'Poor internal consistency';

  return {
    items,
    respondents,
    alpha,
    interpretation,
  };
}

export function parseMatrixRows(raw: string): number[][] {
  return raw
    .split(/\r?\n/)
    .map((line) => parseNumberList(line))
    .filter((row) => row.length > 0);
}
