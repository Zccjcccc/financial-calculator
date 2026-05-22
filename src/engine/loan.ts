import type {
  LoanInputs,
  EqualInstalmentResult,
  EqualPrincipalResult,
  PrepaymentResult,
  MonthlyRow,
} from '../types';

function validatePositive(name: string, value: number): void {
  if (value <= 0 || !Number.isFinite(value)) throw new Error(`${name}必须为正数`);
}

function computeMonthlyPayment(amount: number, monthlyRate: number, months: number): number {
  if (monthlyRate === 0) return amount / months;
  return (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
    (Math.pow(1 + monthlyRate, months) - 1);
}

export function calcEqualInstalment(inputs: LoanInputs): EqualInstalmentResult {
  const { amount, annualRate, years } = inputs;

  validatePositive('贷款金额', amount);
  if (annualRate < 0) throw new Error('年利率不能为负');
  if (years <= 0 || !Number.isInteger(years)) throw new Error('贷款年限必须为正整数');

  const months = years * 12;
  const monthlyRate = annualRate / 12;
  const monthlyPayment = computeMonthlyPayment(amount, monthlyRate, months);
  const roundedPayment = Math.round(monthlyPayment * 100) / 100;

  let balance = amount;
  const schedule: MonthlyRow[] = [];

  for (let i = 1; i <= months; i++) {
    const interest = Math.round(balance * monthlyRate * 100) / 100;
    const principal = i === months
      ? Math.round(balance * 100) / 100
      : roundedPayment - interest;
    balance -= principal;
    schedule.push({
      month: i,
      payment: i === months ? principal + interest : roundedPayment,
      principal: Math.round(principal * 100) / 100,
      interest,
      balance: Math.round(Math.max(0, balance) * 100) / 100,
    });
  }

  const totalPayment = schedule.reduce((s, r) => s + r.payment, 0);
  const totalInterest = totalPayment - amount;

  return {
    monthlyPayment: roundedPayment,
    totalPayment: Math.round(totalPayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    schedule,
  };
}

export function calcEqualPrincipal(inputs: LoanInputs): EqualPrincipalResult {
  const { amount, annualRate, years } = inputs;

  validatePositive('贷款金额', amount);
  if (annualRate < 0) throw new Error('年利率不能为负');
  if (years <= 0 || !Number.isInteger(years)) throw new Error('贷款年限必须为正整数');

  const months = years * 12;
  const monthlyRate = annualRate / 12;
  const monthlyPrincipal = Math.round((amount / months) * 100) / 100;

  let balance = amount;
  const schedule: MonthlyRow[] = [];

  for (let i = 1; i <= months; i++) {
    const interest = Math.round(balance * monthlyRate * 100) / 100;
    const principal = i === months
      ? Math.round(balance * 100) / 100
      : monthlyPrincipal;
    const payment = principal + interest;
    balance -= principal;
    schedule.push({
      month: i,
      payment: Math.round(payment * 100) / 100,
      principal: Math.round(principal * 100) / 100,
      interest,
      balance: Math.round(Math.max(0, balance) * 100) / 100,
    });
  }

  const totalPayment = schedule.reduce((s, r) => s + r.payment, 0);
  const totalInterest = totalPayment - amount;

  return {
    firstMonthlyPayment: schedule[0].payment,
    lastMonthlyPayment: schedule[months - 1].payment,
    totalPayment: Math.round(totalPayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    schedule,
  };
}

export function calcPrepayment(
  inputs: LoanInputs & { prepayAmount: number; prepayMonth: number }
): PrepaymentResult {
  const { amount, annualRate, years, prepayAmount, prepayMonth } = inputs;

  validatePositive('贷款金额', amount);
  if (annualRate < 0) throw new Error('年利率不能为负');
  if (years <= 0 || !Number.isInteger(years)) throw new Error('贷款年限必须为正整数');
  validatePositive('提前还款金额', prepayAmount);
  if (!Number.isInteger(prepayMonth) || prepayMonth < 1 || prepayMonth > years * 12)
    throw new Error('提前还款月份必须为有效整数');

  const months = years * 12;
  const monthlyRate = annualRate / 12;
  const monthlyPayment = computeMonthlyPayment(amount, monthlyRate, months);
  const roundedPayment = Math.round(monthlyPayment * 100) / 100;

  // Original schedule - total interest without prepayment
  let balance = amount;
  let originalTotalInterest = 0;
  for (let i = 1; i <= months; i++) {
    const interest = Math.round(balance * monthlyRate * 100) / 100;
    originalTotalInterest += interest;
    const principal = roundedPayment - interest;
    balance -= principal;
  }

  // With prepayment
  balance = amount;
  let newTotalInterest = 0;
  let actualMonths = 0;
  for (let i = 1; balance > 0.01 && i <= months; i++) {
    const interest = Math.round(balance * monthlyRate * 100) / 100;
    newTotalInterest += interest;
    let principal = roundedPayment - interest;
    if (i === prepayMonth) {
      principal += prepayAmount;
    }
    balance -= principal;
    actualMonths = i;
  }

  return {
    interestSaved:
      Math.round((originalTotalInterest - newTotalInterest) * 100) / 100,
    monthsShortened: months - actualMonths,
    originalTotalInterest: Math.round(originalTotalInterest * 100) / 100,
    newTotalInterest: Math.round(newTotalInterest * 100) / 100,
  };
}
