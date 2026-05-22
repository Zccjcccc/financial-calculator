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
    expect(result.totalPayment).toBeCloseTo(1_616_560, 0);
    expect(result.totalInterest).toBeCloseTo(616_560, 0);
    expect(result.schedule).toHaveLength(360);
    expect(result.schedule[0].interest).toBeCloseTo(2916.67, 1);
    expect(result.schedule[359].balance).toBeCloseTo(0, 1);

    // Verify amortization self-consistency: payment === principal + interest on each row
    for (const row of result.schedule) {
      expect(row.payment).toBeCloseTo(row.principal + row.interest, 1);
    }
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

  it('throws on non-positive amount with validatePositive', () => {
    expect(() =>
      calcEqualInstalment({ amount: 0, annualRate: 0.05, years: 10 })
    ).toThrow('贷款金额必须为正数');
    expect(() =>
      calcEqualInstalment({ amount: NaN, annualRate: 0.05, years: 10 })
    ).toThrow('贷款金额必须为正数');
  });
});

describe('calcEqualPrincipal', () => {
  it('calculates decreasing monthly payments for 1M loan, 3.5%, 30 years', () => {
    const result = calcEqualPrincipal({
      amount: 1_000_000,
      annualRate: 0.035,
      years: 30,
    });

    expect(result.schedule).toHaveLength(360);
    expect(result.schedule[0].payment).toBeCloseTo(5694.45, 1);
    expect(result.schedule[0].principal).toBeCloseTo(2777.78, 1);
    expect(result.totalInterest).toBeCloseTo(526_458, 0);
    expect(result.schedule[0].payment).toBeGreaterThan(result.schedule[359].payment);
    expect(result.schedule[359].balance).toBeCloseTo(0, 1);
  });

  it('throws on negative amount', () => {
    expect(() =>
      calcEqualPrincipal({ amount: -1000, annualRate: 0.05, years: 10 })
    ).toThrow('贷款金额必须为正数');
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

    expect(result.interestSaved).toBeCloseTo(153_838, 0);
    expect(result.monthsShortened).toBe(56);
    expect(result.originalTotalInterest).toBeCloseTo(616_560, 0);
    expect(result.newTotalInterest).toBeCloseTo(462_722, 0);
  });

  it('throws on invalid prepayMonth', () => {
    expect(() =>
      calcPrepayment({
        amount: 1_000_000,
        annualRate: 0.035,
        years: 30,
        prepayAmount: 100_000,
        prepayMonth: 0,
      })
    ).toThrow('提前还款月份必须为有效整数');

    expect(() =>
      calcPrepayment({
        amount: 1_000_000,
        annualRate: 0.035,
        years: 30,
        prepayAmount: 100_000,
        prepayMonth: 361,
      })
    ).toThrow('提前还款月份必须为有效整数');

    expect(() =>
      calcPrepayment({
        amount: 1_000_000,
        annualRate: 0.035,
        years: 30,
        prepayAmount: 100_000,
        prepayMonth: 12.5,
      })
    ).toThrow('提前还款月份必须为有效整数');
  });
});
