import type { InvestInputs, CompoundResult, RegularInvestResult, AnnualizedRateResult } from '../types';

function validatePositive(name: string, value: number): void {
  if (value < 0 || !Number.isFinite(value)) throw new Error(`${name}不能为负`);
}

export function calcCompound(inputs: InvestInputs): CompoundResult {
  const { principal, annualRate, years } = inputs;
  validatePositive('本金', principal);
  if (annualRate < 0) throw new Error('利率不能为负');
  if (years <= 0 || !Number.isInteger(years)) throw new Error('年限必须为正整数');

  const yearlyBreakdown: { year: number; value: number; earnings: number }[] = [];
  let value = principal;

  for (let y = 1; y <= years; y++) {
    const startValue = value;
    value *= (1 + annualRate);
    yearlyBreakdown.push({
      year: y,
      value: Math.round(value * 100) / 100,
      earnings: Math.round((value - startValue) * 100) / 100,
    });
  }

  return {
    futureValue: Math.round(value * 100) / 100,
    totalEarnings: Math.round((value - principal) * 100) / 100,
    yearlyBreakdown,
  };
}

export function calcRegularInvest(inputs: InvestInputs & { monthlyContribution: number }): RegularInvestResult {
  const { principal, annualRate, years, monthlyContribution } = inputs;
  validatePositive('本金', principal);
  validatePositive('每月定投额', monthlyContribution);
  if (annualRate < 0) throw new Error('利率不能为负');
  if (years <= 0 || !Number.isInteger(years)) throw new Error('年限必须为正整数');

  const monthlyRate = annualRate / 12;
  const months = years * 12;
  let value = principal;
  let totalInvested = principal;

  for (let m = 1; m <= months; m++) {
    value += monthlyContribution;
    totalInvested += monthlyContribution;
    value *= (1 + monthlyRate);
  }

  // Build yearly breakdown (re-compute for clarity)
  const yearlyBreakdown: { year: number; value: number; invested: number; earnings: number }[] = [];
  value = principal;
  totalInvested = principal;
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      value += monthlyContribution;
      totalInvested += monthlyContribution;
      value *= (1 + monthlyRate);
    }
    yearlyBreakdown.push({
      year: y,
      value: Math.round(value * 100) / 100,
      invested: Math.round(totalInvested * 100) / 100,
      earnings: Math.round((value - totalInvested) * 100) / 100,
    });
  }

  return {
    futureValue: Math.round(value * 100) / 100,
    totalInvested: Math.round(totalInvested * 100) / 100,
    totalEarnings: Math.round((value - totalInvested) * 100) / 100,
    yearlyBreakdown,
  };
}

export function calcAnnualizedRate(inputs: { startValue: number; endValue: number; years: number }): AnnualizedRateResult {
  const { startValue, endValue, years } = inputs;
  if (startValue <= 0) throw new Error('初始金额必须为正数');
  if (endValue <= 0) throw new Error('最终金额必须为正数');
  if (years <= 0) throw new Error('年限必须为正数');

  const cagr = Math.pow(endValue / startValue, 1 / years) - 1;
  const totalReturn = endValue - startValue;

  return {
    annualizedRate: Math.round(cagr * 10000) / 10000,
    totalReturn: Math.round(totalReturn * 100) / 100,
    cagr: Math.round(cagr * 10000) / 10000,
  };
}

export function ruleOf72(annualRate: number): number {
  if (annualRate <= 0) throw new Error('利率必须为正数');
  return Math.round((72 / (annualRate * 100)) * 10) / 10;
}
