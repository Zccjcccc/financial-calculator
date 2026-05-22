import type {
  LoanInputs,
  EqualInstalmentResult,
  EqualPrincipalResult,
  PrepaymentResult,
  MonthlyRow,
} from '../types';

export function calcEqualInstalment(inputs: LoanInputs): EqualInstalmentResult {
  const { amount, annualRate, years } = inputs;

  if (amount <= 0) throw new Error('贷款金额必须为正数');
  if (annualRate < 0) throw new Error('年利率不能为负');
  if (years <= 0 || !Number.isInteger(years)) throw new Error('贷款年限必须为正整数');

  const months = years * 12;
  const monthlyRate = annualRate / 12;
  const monthlyPayment =
    monthlyRate === 0
      ? amount / months
      : (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1);

  const roundedMonthlyPayment = Math.round(monthlyPayment * 100) / 100;
  let balance = amount;
  const schedule: MonthlyRow[] = [];

  for (let i = 1; i <= months; i++) {
    const interest = balance * monthlyRate;
    const principal = monthlyPayment - interest;
    balance -= principal;
    schedule.push({
      month: i,
      payment: roundedMonthlyPayment,
      principal: Math.round(principal * 100) / 100,
      interest: Math.round(interest * 100) / 100,
      balance: Math.round(Math.max(0, balance) * 100) / 100,
    });
  }

  const totalPayment = roundedMonthlyPayment * months;
  const totalInterest = totalPayment - amount;

  return {
    monthlyPayment: roundedMonthlyPayment,
    totalPayment: Math.round(totalPayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    schedule,
  };
}

export function calcEqualPrincipal(inputs: LoanInputs): EqualPrincipalResult {
  const { amount, annualRate, years } = inputs;

  if (amount <= 0) throw new Error('贷款金额必须为正数');
  if (annualRate < 0) throw new Error('年利率不能为负');
  if (years <= 0 || !Number.isInteger(years)) throw new Error('贷款年限必须为正整数');

  const months = years * 12;
  const monthlyRate = annualRate / 12;
  const monthlyPrincipal = amount / months;

  let balance = amount;
  const schedule: MonthlyRow[] = [];

  for (let i = 1; i <= months; i++) {
    const interest = balance * monthlyRate;
    const payment = monthlyPrincipal + interest;
    balance -= monthlyPrincipal;
    schedule.push({
      month: i,
      payment: Math.round(payment * 100) / 100,
      principal: Math.round(monthlyPrincipal * 100) / 100,
      interest: Math.round(interest * 100) / 100,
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

  if (prepayAmount <= 0) throw new Error('提前还款金额必须为正数');
  if (prepayMonth < 1 || prepayMonth > years * 12)
    throw new Error('提前还款月份超出贷款期限');

  const months = years * 12;
  const monthlyRate = annualRate / 12;

  const monthlyPayment =
    monthlyRate === 0
      ? amount / months
      : (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1);

  // Original schedule - total interest without prepayment
  let balance = amount;
  let originalTotalInterest = 0;
  for (let i = 1; i <= months; i++) {
    const interest = balance * monthlyRate;
    originalTotalInterest += interest;
    const principal = monthlyPayment - interest;
    balance -= principal;
  }

  // With prepayment
  balance = amount;
  let newTotalInterest = 0;
  let actualMonths = 0;
  for (let i = 1; balance > 0.01 && i <= months; i++) {
    const interest = balance * monthlyRate;
    newTotalInterest += interest;
    let principal = monthlyPayment - interest;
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
