export type CalcType = 'loan' | 'invest' | 'savings' | 'tax';

export interface LoanInputs {
  amount: number;
  annualRate: number;
  years: number;
}

export interface EqualInstalmentResult {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  schedule: MonthlyRow[];
}

export interface EqualPrincipalResult {
  firstMonthlyPayment: number;
  lastMonthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  schedule: MonthlyRow[];
}

export interface MonthlyRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface PrepaymentResult {
  interestSaved: number;
  monthsShortened: number;
  originalTotalInterest: number;
  newTotalInterest: number;
}

export interface InvestInputs {
  principal: number;
  annualRate: number;
  years: number;
  monthlyContribution?: number;
  inflationRate?: number;
}

export interface CompoundResult {
  futureValue: number;
  totalEarnings: number;
  yearlyBreakdown: { year: number; value: number; earnings: number }[];
}

export interface RegularInvestResult {
  futureValue: number;
  totalInvested: number;
  totalEarnings: number;
  yearlyBreakdown: { year: number; value: number; invested: number; earnings: number }[];
}

export interface AnnualizedRateResult {
  annualizedRate: number;
  totalReturn: number;
  cagr: number;
}

export interface SavingsInputs {
  principal: number;
  annualRate: number;
  years: number;
  frequency: 'monthly' | 'yearly' | 'once';
}

export interface SavingsResult {
  finalAmount: number;
  totalInterest: number;
}

export interface AnnuityInputs {
  payment: number;
  annualRate: number;
  periods: number;
  paymentType: 'end' | 'beginning';
}

export interface TaxInputs {
  monthlySalary: number;
  yearEndBonus?: number;
  socialInsuranceBase: number;
  city: string;
  specialDeductions?: number;
}

export interface TaxResult {
  monthlyTax: number;
  annualTax: number;
  afterTaxIncome: number;
  socialInsurance: {
    pension: number;
    medical: number;
    unemployment: number;
    housingFund: number;
    total: number;
  };
}

export interface BonusTaxResult {
  separateMethod: { tax: number; afterTax: number };
  combinedMethod: { tax: number; afterTax: number };
  recommendation: 'separate' | 'combined';
}

export type HistoryInputs = {
  loan: LoanInputs;
  invest: InvestInputs;
  savings: SavingsInputs;
  tax: TaxInputs;
};

export type HistoryResults = {
  loan: EqualInstalmentResult | EqualPrincipalResult | PrepaymentResult;
  invest: CompoundResult | RegularInvestResult | AnnualizedRateResult;
  savings: SavingsResult;
  tax: TaxResult | BonusTaxResult;
};

export interface HistoryRecord<T extends CalcType = CalcType> {
  id?: number;
  type: T;
  subType: string;
  inputs: HistoryInputs[T];
  results: HistoryResults[T];
  createdAt: Date;
  note?: string;
}
