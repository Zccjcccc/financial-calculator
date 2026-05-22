import { describe, it, expect } from 'vitest';
import type {
  CalcType,
  LoanInputs,
  EqualInstalmentResult,
  EqualPrincipalResult,
  MonthlyRow,
  PrepaymentResult,
  InvestInputs,
  CompoundResult,
  RegularInvestResult,
  AnnualizedRateResult,
  SavingsInputs,
  SavingsResult,
  AnnuityInputs,
  TaxInputs,
  TaxResult,
  BonusTaxResult,
  HistoryRecord,
} from './index';

describe('types', () => {
  it('CalcType is a union of string literals', () => {
    const loanType: CalcType = 'loan';
    const investType: CalcType = 'invest';
    const savingsType: CalcType = 'savings';
    const taxType: CalcType = 'tax';
    expect(loanType).toBe('loan');
    expect(investType).toBe('invest');
    expect(savingsType).toBe('savings');
    expect(taxType).toBe('tax');
  });

  it('LoanInputs requires all fields', () => {
    const inputs: LoanInputs = {
      amount: 1000000,
      annualRate: 0.035,
      years: 30,
    };
    expect(inputs.amount).toBe(1000000);
    expect(inputs.annualRate).toBe(0.035);
    expect(inputs.years).toBe(30);
  });

  it('MonthlyRow has correct shape', () => {
    const row: MonthlyRow = {
      month: 1,
      payment: 5000,
      principal: 3000,
      interest: 2000,
      balance: 997000,
    };
    expect(row.month).toBe(1);
    expect(row.balance).toBe(997000);
  });

  it('EqualInstalmentResult includes schedule', () => {
    const result: EqualInstalmentResult = {
      monthlyPayment: 4490,
      totalPayment: 1616400,
      totalInterest: 616400,
      schedule: [],
    };
    expect(result.monthlyPayment).toBe(4490);
  });

  it('EqualPrincipalResult includes first/last monthly payment', () => {
    const result: EqualPrincipalResult = {
      firstMonthlyPayment: 5694,
      lastMonthlyPayment: 2790,
      totalPayment: 1526667,
      totalInterest: 526667,
      schedule: [],
    };
    expect(result.firstMonthlyPayment).toBe(5694);
  });

  it('PrepaymentResult tracks interest saved and months shortened', () => {
    const result: PrepaymentResult = {
      interestSaved: 120000,
      monthsShortened: 36,
      originalTotalInterest: 616400,
      newTotalInterest: 496400,
    };
    expect(result.interestSaved).toBe(120000);
  });

  it('InvestInputs accepts optional monthlyContribution and inflationRate', () => {
    const minimal: InvestInputs = { principal: 100000, annualRate: 0.1, years: 10 };
    const full: InvestInputs = { principal: 100000, annualRate: 0.1, years: 10, monthlyContribution: 5000, inflationRate: 0.03 };
    expect(minimal.principal).toBe(100000);
    expect(full.monthlyContribution).toBe(5000);
  });

  it('CompoundResult has yearlyBreakdown array', () => {
    const result: CompoundResult = {
      futureValue: 259374,
      totalEarnings: 159374,
      yearlyBreakdown: [{ year: 1, value: 110000, earnings: 10000 }],
    };
    expect(result.yearlyBreakdown[0].year).toBe(1);
  });

  it('RegularInvestResult has invested field in yearlyBreakdown', () => {
    const result: RegularInvestResult = {
      futureValue: 700000,
      totalInvested: 600000,
      totalEarnings: 100000,
      yearlyBreakdown: [{ year: 1, value: 160000, invested: 60000, earnings: 10000 }],
    };
    expect(result.yearlyBreakdown[0].invested).toBe(60000);
  });

  it('AnnualizedRateResult includes cagr', () => {
    const result: AnnualizedRateResult = {
      annualizedRate: 0.12,
      totalReturn: 200000,
      cagr: 0.12,
    };
    expect(result.cagr).toBe(0.12);
  });

  it('SavingsInputs frequency is constrained union', () => {
    const monthly: SavingsInputs = { principal: 100000, annualRate: 0.03, years: 5, frequency: 'monthly' };
    const yearly: SavingsInputs = { principal: 100000, annualRate: 0.03, years: 5, frequency: 'yearly' };
    const once: SavingsInputs = { principal: 100000, annualRate: 0.03, years: 5, frequency: 'once' };
    expect(monthly.frequency).toBe('monthly');
    expect(yearly.frequency).toBe('yearly');
    expect(once.frequency).toBe('once');
  });

  it('SavingsResult has finalAmount and totalInterest', () => {
    const result: SavingsResult = { finalAmount: 115927, totalInterest: 15927 };
    expect(result.finalAmount).toBe(115927);
  });

  it('AnnuityInputs paymentType is constrained', () => {
    const end: AnnuityInputs = { payment: 5000, annualRate: 0.04, periods: 60, paymentType: 'end' };
    const beginning: AnnuityInputs = { payment: 5000, annualRate: 0.04, periods: 60, paymentType: 'beginning' };
    expect(end.paymentType).toBe('end');
    expect(beginning.paymentType).toBe('beginning');
  });

  it('TaxInputs includes optional yearEndBonus and specialDeductions', () => {
    const inputs: TaxInputs = {
      monthlySalary: 15000,
      socialInsuranceBase: 15000,
      city: '北京',
      specialDeductions: 2000,
    };
    expect(inputs.monthlySalary).toBe(15000);
    expect(inputs.city).toBe('北京');
  });

  it('TaxResult has nested socialInsurance object', () => {
    const result: TaxResult = {
      monthlyTax: 500,
      annualTax: 6000,
      afterTaxIncome: 174000,
      socialInsurance: { pension: 1200, medical: 300, unemployment: 75, housingFund: 1800, total: 3375 },
    };
    expect(result.socialInsurance.total).toBe(3375);
  });

  it('BonusTaxResult recommendation is constrained', () => {
    const result: BonusTaxResult = {
      separateMethod: { tax: 3000, afterTax: 27000 },
      combinedMethod: { tax: 4500, afterTax: 25500 },
      recommendation: 'separate',
    };
    expect(result.recommendation).toBe('separate');
  });

  it('HistoryRecord type field is constrained to CalcType', () => {
    const record: HistoryRecord<'loan'> = {
      type: 'loan',
      subType: '等额本息',
      inputs: { amount: 1000000, annualRate: 0.035, years: 30 },
      results: { monthlyPayment: 4490, totalPayment: 1616400, totalInterest: 616400, schedule: [] },
      createdAt: new Date(),
    };
    expect(record.type).toBe('loan');
  });

  it('HistoryRecord supports optional id and note', () => {
    const record: HistoryRecord<'invest'> = {
      id: 1,
      type: 'invest',
      subType: 'compound',
      inputs: { principal: 100000, annualRate: 0.1, years: 10 },
      results: { futureValue: 259374, totalEarnings: 159374, yearlyBreakdown: [] },
      createdAt: new Date(),
      note: '测试记录',
    };
    expect(record.id).toBe(1);
    expect(record.note).toBe('测试记录');
  });
});
