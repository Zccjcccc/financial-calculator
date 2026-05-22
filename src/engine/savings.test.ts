import { describe, it, expect } from 'vitest';
import { calcFixedDeposit, calcAnnuity } from './savings';

describe('calcFixedDeposit', () => {
  it('calculates lump sum deposit', () => {
    const result = calcFixedDeposit({ principal: 100_000, annualRate: 0.0275, years: 3, frequency: 'once' });
    expect(result.finalAmount).toBeGreaterThan(100_000);
    expect(result.totalInterest).toBeCloseTo(8478.95, 1);
  });

  it('calculates monthly deposit', () => {
    const result = calcFixedDeposit({ principal: 1000, annualRate: 0.02, years: 5, frequency: 'monthly' });
    expect(result.finalAmount).toBeGreaterThan(0);
    expect(result.totalInterest).toBeGreaterThan(0);
  });

  it('throws on negative values', () => {
    expect(() => calcFixedDeposit({ principal: -1, annualRate: 0.02, years: 1, frequency: 'once' })).toThrow();
  });
});

describe('calcAnnuity', () => {
  it('calculates annuity future value (end)', () => {
    const result = calcAnnuity({ payment: 10_000, annualRate: 0.05, periods: 10, paymentType: 'end' });
    expect(result.finalAmount).toBeCloseTo(125778.93, 1);
  });

  it('calculates annuity future value (beginning)', () => {
    const result = calcAnnuity({ payment: 10_000, annualRate: 0.05, periods: 10, paymentType: 'beginning' });
    expect(result.finalAmount).toBeCloseTo(132067.87, 1);
  });

  it('calculates perpetuity present value', () => {
    const result = calcAnnuity({ payment: 10_000, annualRate: 0.05, periods: Infinity, paymentType: 'end' });
    expect(result.finalAmount).toBeCloseTo(200_000, 1);
  });
});
