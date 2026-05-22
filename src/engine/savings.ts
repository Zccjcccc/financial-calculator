import type { SavingsInputs, SavingsResult, AnnuityInputs } from '../types';

function validateNonNegative(name: string, value: number): void {
  if (value < 0 || !Number.isFinite(value)) throw new Error(`${name}不能为负`);
}

export function calcFixedDeposit(inputs: SavingsInputs): SavingsResult {
  const { principal, annualRate, years, frequency } = inputs;
  validateNonNegative('本金', principal);
  if (annualRate < 0) throw new Error('利率不能为负');
  if (years <= 0) throw new Error('年限必须为正数');

  let finalAmount: number;
  let totalPrincipal: number;

  if (frequency === 'once') {
    finalAmount = principal * Math.pow(1 + annualRate, years);
    totalPrincipal = principal;
  } else if (frequency === 'yearly') {
    let total = 0;
    for (let y = 0; y < years; y++) {
      total = (total + principal) * (1 + annualRate);
    }
    finalAmount = total;
    totalPrincipal = principal * years;
  } else {
    const months = years * 12;
    const monthlyRate = annualRate / 12;
    let total = 0;
    for (let m = 0; m < months; m++) {
      total = (total + principal) * (1 + monthlyRate);
    }
    finalAmount = total;
    totalPrincipal = principal * months;
  }

  return {
    finalAmount: Math.round(finalAmount * 100) / 100,
    totalInterest: Math.round((finalAmount - totalPrincipal) * 100) / 100,
  };
}

export function calcAnnuity(inputs: AnnuityInputs): SavingsResult {
  const { payment, annualRate, periods, paymentType } = inputs;
  if (payment <= 0) throw new Error('每期支付额必须为正数');
  if (annualRate < 0) throw new Error('利率不能为负');

  let finalAmount: number;

  if (!isFinite(periods)) {
    finalAmount = payment / annualRate;
  } else {
    if (periods <= 0 || !Number.isInteger(periods)) throw new Error('期数必须为正整数');
    const factor = (Math.pow(1 + annualRate, periods) - 1) / annualRate;
    finalAmount = payment * factor;
    if (paymentType === 'beginning') {
      finalAmount *= (1 + annualRate);
    }
  }

  return {
    finalAmount: Math.round(finalAmount * 100) / 100,
    totalInterest: Math.round((finalAmount - payment * (isFinite(periods) ? periods : 1)) * 100) / 100,
  };
}
