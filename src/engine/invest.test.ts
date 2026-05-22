import { describe, it, expect } from 'vitest';
import { calcCompound, calcRegularInvest, calcAnnualizedRate, ruleOf72 } from './invest';

describe('calcCompound', () => {
  it('calculates future value correctly', () => {
    const result = calcCompound({ principal: 100_000, annualRate: 0.05, years: 10 });
    expect(result.futureValue).toBeCloseTo(162889.46, 1);
    expect(result.totalEarnings).toBeCloseTo(62889.46, 1);
    expect(result.yearlyBreakdown).toHaveLength(10);
  });

  it('handles zero principal', () => {
    const result = calcCompound({ principal: 0, annualRate: 0.05, years: 10 });
    expect(result.futureValue).toBe(0);
  });

  it('throws on negative principal', () => {
    expect(() => calcCompound({ principal: -1000, annualRate: 0.05, years: 10 }))
      .toThrow();
  });
});

describe('calcRegularInvest', () => {
  it('calculates monthly investment growth', () => {
    const result = calcRegularInvest({
      principal: 0, annualRate: 0.06, years: 20, monthlyContribution: 1000,
    });
    expect(result.futureValue).toBeGreaterThan(result.totalInvested);
    expect(result.totalInvested).toBeCloseTo(240_000, 0);
    expect(result.yearlyBreakdown).toHaveLength(20);
  });
});

describe('calcAnnualizedRate', () => {
  it('calculates CAGR for doubling in 7 years', () => {
    const result = calcAnnualizedRate({ startValue: 100_000, endValue: 200_000, years: 7 });
    expect(result.annualizedRate).toBeCloseTo(0.1041, 2);
  });
});

describe('ruleOf72', () => {
  it('estimates doubling years', () => {
    expect(ruleOf72(0.10)).toBeCloseTo(7.2, 1);
    expect(ruleOf72(0.06)).toBeCloseTo(12, 1);
  });
});
