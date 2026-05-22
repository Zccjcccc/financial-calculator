import { describe, it, expect } from 'vitest';
import { calcEqualInstalment, calcEqualPrincipal, calcPrepayment } from './loan';

describe('calcEqualInstalment', () => {
  it('calculates monthly payment for 1M loan, 3.5%, 30 years', () => {
    const result = calcEqualInstalment({
      amount: 1_000_000,
      annualRate: 0.035,
      years: 30,
    });

    expect(result.monthlyPayment).toBeCloseTo(4490.45, 1);
    expect(result.totalPayment).toBeCloseTo(1_616_562, 0);
    expect(result.totalInterest).toBeCloseTo(616_562, 0);
    expect(result.schedule).toHaveLength(360);
    expect(result.schedule[0].interest).toBeCloseTo(2916.67, 1);
    expect(result.schedule[359].balance).toBeCloseTo(0, 1);
  });

  it('handles zero interest rate', () => {
    const result = calcEqualInstalment({
      amount: 120_000,
      annualRate: 0,
      years: 10,
    });

    expect(result.monthlyPayment).toBeCloseTo(1000, 1);
    expect(result.totalInterest).toBe(0);
  });

  it('throws on negative amount', () => {
    expect(() =>
      calcEqualInstalment({ amount: -1000, annualRate: 0.05, years: 10 })
    ).toThrow('贷款金额必须为正数');
  });
});

describe('calcEqualPrincipal', () => {
  it('calculates decreasing monthly payments', () => {
    const result = calcEqualPrincipal({
      amount: 1_000_000,
      annualRate: 0.035,
      years: 30,
    });

    expect(result.schedule).toHaveLength(360);
    expect(result.schedule[0].payment).toBeGreaterThan(result.schedule[359].payment);
    expect(result.schedule[0].principal).toBeCloseTo(2777.78, 1);
    expect(result.totalInterest).toBeLessThan(600_000);
  });
});

describe('calcPrepayment', () => {
  it('calculates interest saved from early repayment', () => {
    const result = calcPrepayment({
      amount: 1_000_000,
      annualRate: 0.035,
      years: 30,
      prepayAmount: 100_000,
      prepayMonth: 12,
    });

    expect(result.interestSaved).toBeGreaterThan(0);
    expect(result.monthsShortened).toBeGreaterThan(0);
  });
});
