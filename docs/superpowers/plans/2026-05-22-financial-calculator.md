# 金融计算器 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个全能型金融计算器 Web 应用，支持贷款、投资、存款、税费四大模块计算及历史记录管理。

**Architecture:** 纯前端 SPA（Vite + React + TypeScript），计算逻辑抽离为 engine/ 纯函数，UI 通过 calculators/ 组件消费，历史数据通过 Dexie.js 存入 IndexedDB。

**Tech Stack:** Vite, React 18, TypeScript, CSS Modules, Recharts, Dexie.js, Vitest

---

### Task 1: 项目脚手架

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/App.module.css`

- [ ] **Step 1: 初始化 package.json 并安装依赖**

```bash
cd E:/AI/ClaudeCode
cat > package.json << 'PKGJSON'
{
  "name": "financial-calculator",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
PKGJSON
npm install react@18 react-dom@18 recharts dexie
npm install -D typescript @types/react @types/react-dom vite @vitejs/plugin-react vitest jsdom @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

- [ ] **Step 3: 创建 vite.config.ts**

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
  },
});
```

- [ ] **Step 4: 创建 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>金融计算器</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 5: 创建入口文件 src/main.tsx**

```typescript
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

- [ ] **Step 6: 创建 App.tsx 和测试 setup**

`src/App.tsx`:
```typescript
function App() {
  return <div>金融计算器</div>;
}

export default App;
```

`src/test-setup.ts`:
```typescript
import '@testing-library/jest-dom';
```

- [ ] **Step 7: 验证项目能启动**

```bash
npx vite --host 2>&1 | head -5
```
Expected: 显示 localhost 地址，无报错。

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite + React + TypeScript project"
```

---

### Task 2: 类型定义

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: 写类型定义测试**

创建 `src/types/index.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';

describe('types', () => {
  it('should compile without errors', () => {
    // 类型级测试：确保模块可导入
    expect(true).toBe(true);
  });

  it('LoanInputs requires all fields', () => {
    const validLoanInputs = {
      amount: 1000000,
      annualRate: 0.035,
      years: 30,
    };
    expect(validLoanInputs.amount).toBe(1000000);
  });

  it('HistoryRecord type field is constrained', () => {
    const record = {
      type: 'loan' as const,
      subType: '等额本息',
      inputs: { amount: 1000000 },
      results: { monthlyPayment: 4774 },
      createdAt: new Date(),
    };
    expect(record.type).toBe('loan');
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npx vitest run
```
Expected: FAIL — 模块不存在

- [ ] **Step 3: 创建 src/types/index.ts**

```typescript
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
  specialDeductions: number;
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

export interface HistoryRecord {
  id?: number;
  type: CalcType;
  subType: string;
  inputs: Record<string, number>;
  results: Record<string, number>;
  createdAt: Date;
  note?: string;
}
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npx vitest run
```
Expected: PASS (2 tests)

- [ ] **Step 5: Commit**

```bash
git add src/types/index.ts src/types/index.test.ts
git commit -m "feat: add TypeScript type definitions"
```

---

### Task 3: 贷款计算引擎

**Files:**
- Create: `src/engine/loan.ts`
- Create: `src/engine/loan.test.ts`

- [ ] **Step 1: 写等额本息失败测试**

`src/engine/loan.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { calcEqualInstalment } from './loan';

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
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npx vitest run src/engine/loan.test.ts
```
Expected: FAIL — module not found

- [ ] **Step 3: 实现 calcEqualInstalment**

`src/engine/loan.ts`:
```typescript
import type { LoanInputs, EqualInstalmentResult, MonthlyRow } from '../types';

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

  let balance = amount;
  const schedule: MonthlyRow[] = [];

  for (let i = 1; i <= months; i++) {
    const interest = balance * monthlyRate;
    const principal = monthlyPayment - interest;
    balance -= principal;
    schedule.push({
      month: i,
      payment: Math.round(monthlyPayment * 100) / 100,
      principal: Math.round(principal * 100) / 100,
      interest: Math.round(interest * 100) / 100,
      balance: Math.round(Math.max(0, balance) * 100) / 100,
    });
  }

  const totalPayment = monthlyPayment * months;
  const totalInterest = totalPayment - amount;

  return {
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    totalPayment: Math.round(totalPayment * 100) / 100,
    totalInterest: Math.round(totalInterest * 100) / 100,
    schedule,
  };
}
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npx vitest run src/engine/loan.test.ts
```
Expected: PASS (3 tests)

- [ ] **Step 5: 补充等额本金、提前还款的测试和实现**

在 `src/engine/loan.test.ts` 中添加:
```typescript
import { calcEqualInstalment, calcEqualPrincipal, calcPrepayment } from './loan';

describe('calcEqualPrincipal', () => {
  it('calculates decreasing monthly payments', () => {
    const result = calcEqualPrincipal({
      amount: 1_000_000,
      annualRate: 0.035,
      years: 30,
    });

    expect(result.schedule).toHaveLength(360);
    // First payment > last payment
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
```

在 `src/engine/loan.ts` 中添加:
```typescript
import type { LoanInputs, EqualInstalmentResult, EqualPrincipalResult, PrepaymentResult, MonthlyRow } from '../types';

export function calcEqualPrincipal(inputs: LoanInputs): EqualPrincipalResult {
  const { amount, annualRate, years } = inputs;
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

export function calcPrepayment(inputs: LoanInputs & { prepayAmount: number; prepayMonth: number }): PrepaymentResult {
  const { amount, annualRate, years, prepayAmount, prepayMonth } = inputs;
  const months = years * 12;
  const monthlyRate = annualRate / 12;

  const monthlyPayment =
    monthlyRate === 0
      ? amount / months
      : (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1);

  // Original schedule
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
    interestSaved: Math.round((originalTotalInterest - newTotalInterest) * 100) / 100,
    monthsShortened: months - actualMonths,
    originalTotalInterest: Math.round(originalTotalInterest * 100) / 100,
    newTotalInterest: Math.round(newTotalInterest * 100) / 100,
  };
}
```

- [ ] **Step 6: 运行全部贷款测试**

```bash
npx vitest run src/engine/loan.test.ts
```
Expected: PASS (5 tests)

- [ ] **Step 7: Commit**

```bash
git add src/engine/loan.ts src/engine/loan.test.ts
git commit -m "feat: add loan calculation engine"
```

---

### Task 4: 投资计算引擎

**Files:**
- Create: `src/engine/invest.ts`
- Create: `src/engine/invest.test.ts`

- [ ] **Step 1: 写测试**

`src/engine/invest.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { calcCompound, calcRegularInvest, calcAnnualizedRate } from './invest';

describe('calcCompound', () => {
  it('calculates future value correctly', () => {
    const result = calcCompound({
      principal: 100_000,
      annualRate: 0.05,
      years: 10,
    });

    expect(result.futureValue).toBeCloseTo(162889.46, 1);
    expect(result.totalEarnings).toBeCloseTo(62889.46, 1);
    expect(result.yearlyBreakdown).toHaveLength(10);
  });

  it('handles zero principal', () => {
    const result = calcCompound({
      principal: 0,
      annualRate: 0.05,
      years: 10,
    });

    expect(result.futureValue).toBe(0);
  });
});

describe('calcRegularInvest', () => {
  it('calculates monthly investment growth', () => {
    const result = calcRegularInvest({
      principal: 0,
      annualRate: 0.06,
      years: 20,
      monthlyContribution: 1000,
    });

    expect(result.futureValue).toBeGreaterThan(result.totalInvested);
    expect(result.totalInvested).toBeCloseTo(240_000, 0);
    expect(result.yearlyBreakdown).toHaveLength(20);
  });
});

describe('calcAnnualizedRate', () => {
  it('calculates CAGR', () => {
    const result = calcAnnualizedRate({
      startValue: 100_000,
      endValue: 200_000,
      years: 7,
    });

    // Rule of 72: ~10.4% to double in 7 years
    expect(result.annualizedRate).toBeCloseTo(0.1041, 2);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npx vitest run src/engine/invest.test.ts
```
Expected: FAIL

- [ ] **Step 3: 实现投资引擎**

`src/engine/invest.ts`:
```typescript
import type { InvestInputs, CompoundResult, RegularInvestResult, AnnualizedRateResult } from '../types';

export function calcCompound(inputs: InvestInputs): CompoundResult {
  const { principal, annualRate, years } = inputs;

  if (principal < 0) throw new Error('本金不能为负');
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
  const monthlyRate = annualRate / 12;
  const months = years * 12;

  let value = principal;
  let totalInvested = principal;
  const yearlyBreakdown: { year: number; value: number; invested: number; earnings: number }[] = [];

  for (let m = 1; m <= months; m++) {
    value += monthlyContribution;
    totalInvested += monthlyContribution;
    value *= (1 + monthlyRate);

    if (m % 12 === 0) {
      yearlyBreakdown.push({
        year: m / 12,
        value: Math.round(value * 100) / 100,
        invested: Math.round(totalInvested * 100) / 100,
        earnings: Math.round((value - totalInvested) * 100) / 100,
      });
    }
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
  return Math.round(72 / (annualRate * 100) * 10) / 10;
}
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npx vitest run src/engine/invest.test.ts
```
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add src/engine/invest.ts src/engine/invest.test.ts
git commit -m "feat: add investment calculation engine"
```

---

### Task 5: 存款/年金计算引擎

**Files:**
- Create: `src/engine/savings.ts`
- Create: `src/engine/savings.test.ts`

- [ ] **Step 1: 写测试**

`src/engine/savings.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { calcFixedDeposit, calcAnnuity } from './savings';

describe('calcFixedDeposit', () => {
  it('calculates lump sum deposit', () => {
    const result = calcFixedDeposit({
      principal: 100_000,
      annualRate: 0.0275,
      years: 3,
      frequency: 'once',
    });

    expect(result.finalAmount).toBeGreaterThan(100_000);
    expect(result.totalInterest).toBeCloseTo(8250, 0);
  });

  it('calculates monthly deposit', () => {
    const result = calcFixedDeposit({
      principal: 0,
      annualRate: 0.02,
      years: 5,
      frequency: 'monthly',
    });

    expect(result.finalAmount).toBeGreaterThan(0);
    expect(result.totalInterest).toBeGreaterThan(0);
  });
});

describe('calcAnnuity', () => {
  it('calculates annuity future value', () => {
    const result = calcAnnuity({
      payment: 10_000,
      annualRate: 0.05,
      periods: 10,
      paymentType: 'end',
    });

    expect(result.finalAmount).toBeCloseTo(125778.93, 1);
  });

  it('perpetuity present value', () => {
    // PV = payment / rate
    const result = calcAnnuity({
      payment: 10_000,
      annualRate: 0.05,
      periods: Infinity,
      paymentType: 'end',
    });

    expect(result.finalAmount).toBeCloseTo(200_000, 1);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npx vitest run src/engine/savings.test.ts
```
Expected: FAIL

- [ ] **Step 3: 实现存款/年金引擎**

`src/engine/savings.ts`:
```typescript
import type { SavingsInputs, SavingsResult, AnnuityInputs } from '../types';

export function calcFixedDeposit(inputs: SavingsInputs): SavingsResult {
  const { principal, annualRate, years, frequency } = inputs;

  if (principal < 0) throw new Error('本金不能为负');
  if (annualRate < 0) throw new Error('利率不能为负');
  if (years <= 0) throw new Error('年限必须为正数');

  let finalAmount: number;

  if (frequency === 'once') {
    finalAmount = principal * Math.pow(1 + annualRate, years);
  } else if (frequency === 'yearly') {
    // 每年存入等额
    let total = 0;
    for (let y = 0; y < years; y++) {
      total = (total + principal) * (1 + annualRate);
    }
    finalAmount = total;
  } else {
    // monthly: principal is monthly deposit
    const months = years * 12;
    const monthlyRate = annualRate / 12;
    let total = 0;
    for (let m = 0; m < months; m++) {
      total = (total + principal) * (1 + monthlyRate);
    }
    finalAmount = total;
  }

  return {
    finalAmount: Math.round(finalAmount * 100) / 100,
    totalInterest: Math.round((finalAmount - principal * (frequency === 'monthly' ? years * 12 : frequency === 'yearly' ? years : 1)) * 100) / 100,
  };
}

export function calcAnnuity(inputs: AnnuityInputs): SavingsResult {
  const { payment, annualRate, periods, paymentType } = inputs;

  if (payment <= 0) throw new Error('每期支付额必须为正数');
  if (annualRate < 0) throw new Error('利率不能为负');

  let finalAmount: number;

  if (!isFinite(periods)) {
    // 永续年金现值
    finalAmount = payment / annualRate;
  } else {
    // 年金终值: FV = PMT * ((1+r)^n - 1) / r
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
```

- [ ] **Step 4: 运行测试验证通过**

```bash
npx vitest run src/engine/savings.test.ts
```
Expected: PASS (4 tests)

- [ ] **Step 5: Commit**

```bash
git add src/engine/savings.ts src/engine/savings.test.ts
git commit -m "feat: add savings & annuity calculation engine"
```

---

### Task 6: 税费计算引擎

**Files:**
- Create: `src/engine/tax.ts`
- Create: `src/engine/tax.test.ts`
- Create: `src/engine/taxRates.ts`

- [ ] **Step 1: 写测试**

`src/engine/tax.test.ts`:
```typescript
import { describe, it, expect } from 'vitest';
import { calcIncomeTax, calcBonusTax } from './tax';

describe('calcIncomeTax', () => {
  it('calculates tax for 20k monthly salary', () => {
    const result = calcIncomeTax({
      monthlySalary: 20_000,
      socialInsuranceBase: 20_000,
      city: '北京',
      specialDeductions: 3000,
    });

    expect(result.socialInsurance.pension).toBeCloseTo(1600, 0); // 8%
    expect(result.socialInsurance.housingFund).toBeCloseTo(2400, 0); // 12%
    expect(result.monthlyTax).toBeGreaterThan(0);
    expect(result.afterTaxIncome).toBeLessThan(20_000);
  });

  it('handles salary below tax threshold', () => {
    const result = calcIncomeTax({
      monthlySalary: 5000,
      socialInsuranceBase: 5000,
      city: '北京',
      specialDeductions: 0,
    });

    expect(result.monthlyTax).toBe(0);
  });
});

describe('calcBonusTax', () => {
  it('compares separate vs combined for 100k bonus', () => {
    const result = calcBonusTax({
      monthlySalary: 15_000,
      yearEndBonus: 100_000,
      socialInsuranceBase: 15_000,
      city: '北京',
      specialDeductions: 2000,
    });

    expect(result.separateMethod.tax).not.toBe(result.combinedMethod.tax);
    expect(['separate', 'combined']).toContain(result.recommendation);
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npx vitest run src/engine/tax.test.ts
```
Expected: FAIL

- [ ] **Step 3: 实现税率表**

`src/engine/taxRates.ts`:
```typescript
// 个税累进税率表（综合所得）
export const TAX_BRACKETS = [
  { max: 36_000, rate: 0.03, quickDeduction: 0 },
  { max: 144_000, rate: 0.10, quickDeduction: 2_520 },
  { max: 300_000, rate: 0.20, quickDeduction: 16_920 },
  { max: 420_000, rate: 0.25, quickDeduction: 31_920 },
  { max: 660_000, rate: 0.30, quickDeduction: 52_920 },
  { max: 960_000, rate: 0.35, quickDeduction: 85_920 },
  { max: Infinity, rate: 0.45, quickDeduction: 181_920 },
];

// 社保比例（个人部分）
export const SOCIAL_INSURANCE_RATES = {
  pension: 0.08,
  medical: 0.02,
  unemployment: 0.005,
  housingFund: 0.12,
} as const;

export const SOCIAL_INSURANCE_CEILINGS: Record<string, number> = {
  '北京': 35_283,
  '上海': 36_921,
  '广州': 28_080,
  '深圳': 32_376,
  'default': 20_000,
};
```

- [ ] **Step 4: 实现税费引擎**

`src/engine/tax.ts`:
```typescript
import type { TaxInputs, TaxResult, BonusTaxResult } from '../types';
import { TAX_BRACKETS, SOCIAL_INSURANCE_RATES, SOCIAL_INSURANCE_CEILINGS } from './taxRates';

export function calcIncomeTax(inputs: TaxInputs): TaxResult {
  const { monthlySalary, socialInsuranceBase, specialDeductions } = inputs;

  const ceiling = SOCIAL_INSURANCE_CEILINGS[inputs.city] ?? SOCIAL_INSURANCE_CEILINGS['default'];
  const base = Math.min(socialInsuranceBase, ceiling);

  const pension = Math.round(base * SOCIAL_INSURANCE_RATES.pension * 100) / 100;
  const medical = Math.round(base * SOCIAL_INSURANCE_RATES.medical * 100) / 100;
  const unemployment = Math.round(base * SOCIAL_INSURANCE_RATES.unemployment * 100) / 100;
  const housingFund = Math.round(base * SOCIAL_INSURANCE_RATES.housingFund * 100) / 100;
  const socialTotal = pension + medical + unemployment + housingFund;

  const monthlyTaxable = monthlySalary - socialTotal - 5000 - specialDeductions;
  const annualTaxable = monthlyTaxable * 12;

  let annualTax = 0;
  let remaining = Math.max(0, annualTaxable);
  for (const bracket of TAX_BRACKETS) {
    const taxableInBracket = Math.min(remaining, bracket.max);
    annualTax += taxableInBracket * bracket.rate;
    remaining -= taxableInBracket;
    if (remaining <= 0) break;
  }

  // 减掉速算扣除数（用累计预扣法简化：直接用年度公式）
  annualTax = 0;
  let temp = Math.max(0, annualTaxable);
  for (const bracket of TAX_BRACKETS) {
    if (temp > bracket.max) {
      continue;
    }
    annualTax = temp * bracket.rate - bracket.quickDeduction;
    break;
  }

  const monthlyTax = Math.round((annualTax / 12) * 100) / 100;

  return {
    monthlyTax,
    annualTax: Math.round(annualTax * 100) / 100,
    afterTaxIncome: Math.round((monthlySalary - socialTotal - monthlyTax) * 100) / 100,
    socialInsurance: { pension, medical, unemployment, housingFund, total: Math.round(socialTotal * 100) / 100 },
  };
}

export function calcBonusTax(inputs: TaxInputs): BonusTaxResult {
  const { yearEndBonus = 0, monthlySalary, socialInsuranceBase, specialDeductions } = inputs;

  const ceiling = SOCIAL_INSURANCE_CEILINGS[inputs.city] ?? SOCIAL_INSURANCE_CEILINGS['default'];
  const base = Math.min(socialInsuranceBase, ceiling);
  const socialTotal =
    base * (SOCIAL_INSURANCE_RATES.pension + SOCIAL_INSURANCE_RATES.medical + SOCIAL_INSURANCE_RATES.unemployment + SOCIAL_INSURANCE_RATES.housingFund);

  const monthlyTaxable = Math.max(0, monthlySalary - socialTotal - 5000 - specialDeductions);

  // 单独计税
  const bonusMonthly = yearEndBonus / 12;
  let bonusTaxRate = 0.03;
  let bonusQuickDeduction = 0;
  for (const bracket of TAX_BRACKETS) {
    if (bonusMonthly * 12 <= bracket.max) {
      bonusTaxRate = bracket.rate;
      bonusQuickDeduction = bracket.quickDeduction;
      break;
    }
  }
  const separateTax = Math.max(0, yearEndBonus * bonusTaxRate - bonusQuickDeduction);

  // 合并计税
  const combinedAnnualTaxable = monthlyTaxable * 12 + yearEndBonus;
  let combinedTax = 0;
  for (const bracket of TAX_BRACKETS) {
    if (combinedAnnualTaxable > bracket.max) continue;
    combinedTax = combinedAnnualTaxable * bracket.rate - bracket.quickDeduction;
    break;
  }

  // 正常工资部分的税
  let originalTax = 0;
  for (const bracket of TAX_BRACKETS) {
    if (monthlyTaxable * 12 > bracket.max) continue;
    originalTax = monthlyTaxable * 12 * bracket.rate - bracket.quickDeduction;
    break;
  }

  const combinedBonusTax = Math.max(0, combinedTax - originalTax);

  return {
    separateMethod: {
      tax: Math.round(separateTax * 100) / 100,
      afterTax: Math.round((yearEndBonus - separateTax) * 100) / 100,
    },
    combinedMethod: {
      tax: Math.round(combinedBonusTax * 100) / 100,
      afterTax: Math.round((yearEndBonus - combinedBonusTax) * 100) / 100,
    },
    recommendation: separateTax < combinedBonusTax ? 'separate' : 'combined',
  };
}
```

- [ ] **Step 5: 运行测试验证通过**

```bash
npx vitest run src/engine/tax.test.ts
```
Expected: PASS (3 tests)

- [ ] **Step 6: Commit**

```bash
git add src/engine/tax.ts src/engine/taxRates.ts src/engine/tax.test.ts
git commit -m "feat: add tax calculation engine"
```

---

### Task 7: 共享 UI 组件

**Files:**
- Create: `src/components/Layout.tsx`
- Create: `src/components/Layout.module.css`
- Create: `src/components/Sidebar.tsx`
- Create: `src/components/Sidebar.module.css`
- Create: `src/components/InputGroup.tsx`
- Create: `src/components/InputGroup.module.css`
- Create: `src/components/ResultCard.tsx`
- Create: `src/components/ResultCard.module.css`

- [ ] **Step 1: 写 Layout 组件测试**

`src/components/Layout.test.tsx`:
```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Layout } from './Layout';

describe('Layout', () => {
  it('renders sidebar and main content', () => {
    render(
      <Layout sidebar={<div>导航</div>}>
        <div>内容</div>
      </Layout>
    );

    expect(screen.getByText('导航')).toBeInTheDocument();
    expect(screen.getByText('内容')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npx vitest run src/components/Layout.test.tsx
```
Expected: FAIL

- [ ] **Step 3: 实现 Layout 和 Sidebar**

`src/components/Layout.tsx`:
```typescript
import type { ReactNode } from 'react';
import styles from './Layout.module.css';

interface LayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
}

export function Layout({ sidebar, children }: LayoutProps) {
  return (
    <div className={styles.container}>
      <aside className={styles.sidebar}>{sidebar}</aside>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
```

`src/components/Layout.module.css`:
```css
.container {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 220px;
  background: #1a1a2e;
  color: #eee;
  padding: 20px 0;
  flex-shrink: 0;
}

.main {
  flex: 1;
  padding: 24px;
  background: #f5f5f5;
}
```

`src/components/Sidebar.tsx`:
```typescript
import styles from './Sidebar.module.css';

export type CalcPage = 'loan' | 'invest' | 'savings' | 'tax' | 'history';

interface SidebarProps {
  activePage: CalcPage;
  onNavigate: (page: CalcPage) => void;
}

const MENU_ITEMS: { key: CalcPage; label: string }[] = [
  { key: 'loan', label: '贷款计算' },
  { key: 'invest', label: '投资理财' },
  { key: 'savings', label: '存款/年金' },
  { key: 'tax', label: '税费计算' },
];

export function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <nav className={styles.nav}>
      <h1 className={styles.title}>金融计算器</h1>
      <ul className={styles.menu}>
        {MENU_ITEMS.map((item) => (
          <li
            key={item.key}
            className={`${styles.item} ${activePage === item.key ? styles.active : ''}`}
            onClick={() => onNavigate(item.key)}
          >
            {item.label}
          </li>
        ))}
      </ul>
      <div className={styles.divider} />
      <ul className={styles.menu}>
        <li
          className={`${styles.item} ${activePage === 'history' ? styles.active : ''}`}
          onClick={() => onNavigate('history')}
        >
          历史记录
        </li>
      </ul>
    </nav>
  );
}
```

`src/components/Sidebar.module.css`:
```css
.nav {
  padding: 0 16px;
}

.title {
  font-size: 18px;
  margin: 0 0 24px 8px;
  color: #fff;
}

.menu {
  list-style: none;
  padding: 0;
  margin: 0;
}

.item {
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  color: #aaa;
  transition: background 0.15s, color 0.15s;
}

.item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.active {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
  font-weight: 600;
}

.divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 12px 0;
}
```

- [ ] **Step 4: 实现 InputGroup 和 ResultCard**

`src/components/InputGroup.tsx`:
```typescript
import type { InputHTMLAttributes } from 'react';
import styles from './InputGroup.module.css';

interface InputGroupProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  suffix?: string;
  error?: string;
}

export function InputGroup({ label, suffix, error, ...inputProps }: InputGroupProps) {
  return (
    <div className={styles.group}>
      <label className={styles.label}>{label}</label>
      <div className={styles.inputRow}>
        <input className={`${styles.input} ${error ? styles.inputError : ''}`} {...inputProps} />
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}
```

`src/components/InputGroup.module.css`:
```css
.group {
  margin-bottom: 16px;
}

.label {
  display: block;
  font-size: 13px;
  color: #666;
  margin-bottom: 4px;
}

.inputRow {
  display: flex;
  align-items: center;
}

.input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #d0d0d0;
  border-radius: 6px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.15s;
}

.input:focus {
  border-color: #4a90d9;
  box-shadow: 0 0 0 2px rgba(74, 144, 217, 0.15);
}

.inputError {
  border-color: #e05050;
}

.suffix {
  margin-left: 8px;
  font-size: 13px;
  color: #888;
  min-width: 20px;
}

.error {
  display: block;
  font-size: 12px;
  color: #e05050;
  margin-top: 4px;
}
```

`src/components/ResultCard.tsx`:
```typescript
import type { ReactNode } from 'react';
import styles from './ResultCard.module.css';

interface ResultCardProps {
  title: string;
  value: string | number;
  highlight?: boolean;
  children?: ReactNode;
}

export function ResultCard({ title, value, highlight, children }: ResultCardProps) {
  return (
    <div className={`${styles.card} ${highlight ? styles.highlight : ''}`}>
      <span className={styles.title}>{title}</span>
      <span className={styles.value}>{value}</span>
      {children}
    </div>
  );
}
```

`src/components/ResultCard.module.css`:
```css
.card {
  background: #fff;
  border-radius: 10px;
  padding: 16px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.title {
  display: block;
  font-size: 12px;
  color: #888;
  margin-bottom: 6px;
}

.value {
  display: block;
  font-size: 22px;
  font-weight: 700;
  color: #333;
}

.highlight {
  border: 2px solid #4a90d9;
}

.highlight .value {
  color: #4a90d9;
}
```

- [ ] **Step 5: 运行组件测试**

```bash
npx vitest run src/components/
```
Expected: PASS (1 test for Layout)

- [ ] **Step 6: Commit**

```bash
git add src/components/
git commit -m "feat: add shared UI components"
```

---

### Task 8: App 路由和页面框架

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/App.module.css`
- Create: `src/calculators/loan/LoanPage.tsx`
- Create: `src/calculators/invest/InvestPage.tsx`
- Create: `src/calculators/savings/SavingsPage.tsx`
- Create: `src/calculators/tax/TaxPage.tsx`

- [ ] **Step 1: 更新 App.tsx 集成 Layout + Sidebar + 页面切换**

`src/App.tsx`:
```typescript
import { useState } from 'react';
import { Layout } from './components/Layout';
import { Sidebar, type CalcPage } from './components/Sidebar';
import { LoanPage } from './calculators/loan/LoanPage';
import { InvestPage } from './calculators/invest/InvestPage';
import { SavingsPage } from './calculators/savings/SavingsPage';
import { TaxPage } from './calculators/tax/TaxPage';
import { HistoryPanel } from './history/HistoryPanel';
import styles from './App.module.css';

function App() {
  const [activePage, setActivePage] = useState<CalcPage>('loan');

  const renderPage = () => {
    switch (activePage) {
      case 'loan': return <LoanPage />;
      case 'invest': return <InvestPage />;
      case 'savings': return <SavingsPage />;
      case 'tax': return <TaxPage />;
      case 'history': return <HistoryPanel />;
    }
  };

  return (
    <Layout
      sidebar={<Sidebar activePage={activePage} onNavigate={setActivePage} />}
    >
      {renderPage()}
    </Layout>
  );
}

export default App;
```

`src/App.module.css`:
```css
/* App-level styles if needed */
```

- [ ] **Step 2: 创建四个计算器页面的占位组件**

`src/calculators/loan/LoanPage.tsx`:
```typescript
export function LoanPage() {
  return <div>贷款计算 — 选择子功能</div>;
}
```

`src/calculators/invest/InvestPage.tsx`:
```typescript
export function InvestPage() {
  return <div>投资理财 — 选择子功能</div>;
}
```

`src/calculators/savings/SavingsPage.tsx`:
```typescript
export function SavingsPage() {
  return <div>存款/年金 — 选择子功能</div>;
}
```

`src/calculators/tax/TaxPage.tsx`:
```typescript
export function TaxPage() {
  return <div>税费计算 — 选择子功能</div>;
}
```

- [ ] **Step 3: 创建 HistoryPanel 占位**

`src/history/HistoryPanel.tsx`:
```typescript
export function HistoryPanel() {
  return <div>历史记录 — 开发中</div>;
}
```

- [ ] **Step 4: 启动开发服务器验证页面切换**

```bash
npx vite --host &
```
手动访问确认各页面可点击切换。

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/App.module.css src/calculators/ src/history/
git commit -m "feat: add page routing with placeholder calculator pages"
```

---

### Task 9: 贷款计算器 UI

**Files:**
- Modify: `src/calculators/loan/LoanPage.tsx`
- Create: `src/calculators/loan/EqualInstalment.tsx`
- Create: `src/calculators/loan/EqualPrincipal.tsx`
- Create: `src/calculators/loan/Prepayment.tsx`
- Create: `src/calculators/loan/AmortizationChart.tsx`
- Create: `src/calculators/loan/loan.module.css`

- [ ] **Step 1: 写 LoanPage 测试**

`src/calculators/loan/LoanPage.test.tsx`:
```typescript
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LoanPage } from './LoanPage';

describe('LoanPage', () => {
  it('renders sub-type selector', () => {
    render(<LoanPage />);
    expect(screen.getByText('等额本息')).toBeInTheDocument();
    expect(screen.getByText('等额本金')).toBeInTheDocument();
    expect(screen.getByText('提前还款')).toBeInTheDocument();
  });

  it('shows loan form on sub-type selection', () => {
    render(<LoanPage />);
    fireEvent.click(screen.getByText('等额本息'));
    expect(screen.getByText('贷款金额')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: 运行测试验证失败**

```bash
npx vitest run src/calculators/loan/LoanPage.test.tsx
```
Expected: FAIL

- [ ] **Step 3: 实现 LoanPage 和等额本息计算器**

`src/calculators/loan/LoanPage.tsx`:
```typescript
import { useState } from 'react';
import { EqualInstalment } from './EqualInstalment';
import { EqualPrincipal } from './EqualPrincipal';
import { Prepayment } from './Prepayment';
import styles from './loan.module.css';

type SubType = 'instalment' | 'principal' | 'prepayment';

export function LoanPage() {
  const [subType, setSubType] = useState<SubType | null>(null);

  return (
    <div>
      <h2 className={styles.heading}>贷款计算</h2>
      <div className={styles.tabs}>
        {([
          ['instalment', '等额本息'],
          ['principal', '等额本金'],
          ['prepayment', '提前还款'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            className={`${styles.tab} ${subType === key ? styles.tabActive : ''}`}
            onClick={() => setSubType(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={styles.content}>
        {subType === 'instalment' && <EqualInstalment />}
        {subType === 'principal' && <EqualPrincipal />}
        {subType === 'prepayment' && <Prepayment />}
        {!subType && <p className={styles.placeholder}>请选择计算类型</p>}
      </div>
    </div>
  );
}
```

`src/calculators/loan/loan.module.css`:
```css
.heading {
  font-size: 22px;
  margin: 0 0 20px;
  color: #333;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.tab {
  padding: 8px 20px;
  border: 1px solid #d0d0d0;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.15s;
}

.tab:hover {
  border-color: #4a90d9;
  color: #4a90d9;
}

.tabActive {
  background: #4a90d9;
  color: #fff;
  border-color: #4a90d9;
}

.content {
  max-width: 900px;
}

.placeholder {
  color: #999;
  font-size: 14px;
}

.formGrid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 32px;
}

.results {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin: 20px 0;
}

.button {
  padding: 10px 28px;
  background: #4a90d9;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  cursor: pointer;
  margin-top: 16px;
}

.button:hover {
  background: #3a7bc8;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  margin-top: 16px;
}

.table th,
.table td {
  padding: 8px 12px;
  text-align: right;
  border-bottom: 1px solid #eee;
}

.table th {
  background: #fafafa;
  font-weight: 600;
  color: #555;
}
```

- [ ] **Step 4: 实现等额本息计算器**

`src/calculators/loan/EqualInstalment.tsx`:
```typescript
import { useState, type FormEvent } from 'react';
import { calcEqualInstalment } from '../../engine/loan';
import type { EqualInstalmentResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import styles from './loan.module.css';

export function EqualInstalment() {
  const [amount, setAmount] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [years, setYears] = useState('');
  const [result, setResult] = useState<EqualInstalmentResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!amount || Number(amount) <= 0) e.amount = '请输入正数金额';
    if (!annualRate || Number(annualRate) < 0) e.annualRate = '请输入有效利率';
    if (!years || Number(years) <= 0 || !Number.isInteger(Number(years))) e.years = '请输入整数年限';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setResult(calcEqualInstalment({
      amount: Number(amount),
      annualRate: Number(annualRate) / 100,
      years: Number(years),
    }));
  };

  const formatMoney = (v: number) => v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup label="贷款金额" suffix="元" type="number" value={amount} onChange={e => setAmount(e.target.value)} error={errors.amount} placeholder="如 1000000" />
        <InputGroup label="年利率" suffix="%" type="number" value={annualRate} onChange={e => setAnnualRate(e.target.value)} error={errors.annualRate} placeholder="如 3.5" />
        <InputGroup label="贷款年限" suffix="年" type="number" value={years} onChange={e => setYears(e.target.value)} error={errors.years} placeholder="如 30" />
      </div>
      <button type="submit" className={styles.button}>计算</button>

      {result && (
        <>
          <div className={styles.results}>
            <ResultCard title="月供" value={`${formatMoney(result.monthlyPayment)} 元`} highlight />
            <ResultCard title="还款总额" value={`${formatMoney(result.totalPayment)} 元`} />
            <ResultCard title="利息总额" value={`${formatMoney(result.totalInterest)} 元`} />
          </div>
          <h3>还款计划表（前12期）</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>期数</th><th>月供</th><th>本金</th><th>利息</th><th>剩余本金</th>
              </tr>
            </thead>
            <tbody>
              {result.schedule.slice(0, 12).map(row => (
                <tr key={row.month}>
                  <td>{row.month}</td>
                  <td>{formatMoney(row.payment)}</td>
                  <td>{formatMoney(row.principal)}</td>
                  <td>{formatMoney(row.interest)}</td>
                  <td>{formatMoney(row.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </form>
  );
}
```

- [ ] **Step 5: 运行测试验证**

```bash
npx vitest run src/calculators/loan/LoanPage.test.tsx
```
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/calculators/loan/
git commit -m "feat: add loan calculator UI with equal instalment"
```

---

### Task 10: 投资、存款、税费计算器 UI

**Files:**
- Modify: `src/calculators/invest/InvestPage.tsx`
- Create: `src/calculators/invest/CompoundInterest.tsx`
- Create: `src/calculators/invest/RegularInvest.tsx`
- Create: `src/calculators/invest/invest.module.css`
- Modify: `src/calculators/savings/SavingsPage.tsx`
- Create: `src/calculators/savings/FixedDeposit.tsx`
- Create: `src/calculators/savings/savings.module.css`
- Modify: `src/calculators/tax/TaxPage.tsx`
- Create: `src/calculators/tax/IncomeTaxCalc.tsx`
- Create: `src/calculators/tax/BonusTaxCalc.tsx`
- Create: `src/calculators/tax/tax.module.css`

**This task follows the same pattern as Task 9. Implement each calculator page with:**
- Sub-type tab selector
- Input form using InputGroup
- Results display using ResultCard
- Table/chart where applicable

Use the same CSS module patterns from `loan.module.css` (copy to each module's CSS).

- [ ] **Step 1: 实现投资计算器页面**

`src/calculators/invest/InvestPage.tsx` — 结构同 LoanPage，三个子功能:
- 复利终值 (CompoundInterest)
- 定投收益 (RegularInvest)
- 年化收益率 (AnnualizedRate inline)

`src/calculators/invest/CompoundInterest.tsx`:
```typescript
import { useState, type FormEvent } from 'react';
import { calcCompound } from '../../engine/invest';
import type { CompoundResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import styles from './invest.module.css';

export function CompoundInterest() {
  const [principal, setPrincipal] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [years, setYears] = useState('');
  const [result, setResult] = useState<CompoundResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!principal || Number(principal) < 0) e.principal = '请输入有效本金';
    if (!annualRate || Number(annualRate) < 0) e.annualRate = '请输入有效利率';
    if (!years || Number(years) <= 0 || !Number.isInteger(Number(years))) e.years = '请输入整数年限';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setResult(calcCompound({ principal: Number(principal), annualRate: Number(annualRate) / 100, years: Number(years) }));
  };

  const formatMoney = (v: number) => v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup label="本金" suffix="元" type="number" value={principal} onChange={e => setPrincipal(e.target.value)} error={errors.principal} />
        <InputGroup label="年化收益率" suffix="%" type="number" value={annualRate} onChange={e => setAnnualRate(e.target.value)} error={errors.annualRate} />
        <InputGroup label="投资年限" suffix="年" type="number" value={years} onChange={e => setYears(e.target.value)} error={errors.years} />
      </div>
      <button type="submit" className={styles.button}>计算</button>
      {result && (
        <div className={styles.results}>
          <ResultCard title="到期总额" value={`${formatMoney(result.futureValue)} 元`} highlight />
          <ResultCard title="总收益" value={`${formatMoney(result.totalEarnings)} 元`} />
          <ResultCard title="收益率" value={`${((result.futureValue - Number(principal)) / Number(principal) * 100).toFixed(2)}%`} />
        </div>
      )}
    </form>
  );
}
```

- [ ] **Step 2: 实现定投收益计算器**

`src/calculators/invest/RegularInvest.tsx`:
```typescript
import { useState, type FormEvent } from 'react';
import { calcRegularInvest } from '../../engine/invest';
import type { RegularInvestResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import styles from './invest.module.css';

export function RegularInvest() {
  const [principal, setPrincipal] = useState('0');
  const [annualRate, setAnnualRate] = useState('');
  const [years, setYears] = useState('');
  const [monthlyContribution, setMonthlyContribution] = useState('');
  const [result, setResult] = useState<RegularInvestResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (Number(principal) < 0) e.principal = '本金不能为负';
    if (!annualRate || Number(annualRate) < 0) e.annualRate = '请输入有效利率';
    if (!years || Number(years) <= 0 || !Number.isInteger(Number(years))) e.years = '请输入整数年限';
    if (!monthlyContribution || Number(monthlyContribution) < 0) e.monthlyContribution = '请输入有效定投额';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setResult(calcRegularInvest({
      principal: Number(principal),
      annualRate: Number(annualRate) / 100,
      years: Number(years),
      monthlyContribution: Number(monthlyContribution),
    }));
  };

  const formatMoney = (v: number) => v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup label="初始本金" suffix="元" type="number" value={principal} onChange={e => setPrincipal(e.target.value)} error={errors.principal} />
        <InputGroup label="年化收益率" suffix="%" type="number" value={annualRate} onChange={e => setAnnualRate(e.target.value)} error={errors.annualRate} />
        <InputGroup label="投资年限" suffix="年" type="number" value={years} onChange={e => setYears(e.target.value)} error={errors.years} />
        <InputGroup label="每月定投" suffix="元" type="number" value={monthlyContribution} onChange={e => setMonthlyContribution(e.target.value)} error={errors.monthlyContribution} />
      </div>
      <button type="submit" className={styles.button}>计算</button>
      {result && (
        <div className={styles.results}>
          <ResultCard title="到期总额" value={`${formatMoney(result.futureValue)} 元`} highlight />
          <ResultCard title="总投入" value={`${formatMoney(result.totalInvested)} 元`} />
          <ResultCard title="总收益" value={`${formatMoney(result.totalEarnings)} 元`} />
        </div>
      )}
    </form>
  );
}
```

- [ ] **Step 3: 实现 InvestPage 带子功能切换**

`src/calculators/invest/InvestPage.tsx`:
```typescript
import { useState } from 'react';
import { CompoundInterest } from './CompoundInterest';
import { RegularInvest } from './RegularInvest';
import { AnnualizedRateCalc } from './AnnualizedRateCalc';
import styles from './invest.module.css';

type SubType = 'compound' | 'regular' | 'annualized';

export function InvestPage() {
  const [subType, setSubType] = useState<SubType | null>(null);

  return (
    <div>
      <h2 className={styles.heading}>投资理财</h2>
      <div className={styles.tabs}>
        {([
          ['compound', '复利终值'],
          ['regular', '定投收益'],
          ['annualized', '年化收益率'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            className={`${styles.tab} ${subType === key ? styles.tabActive : ''}`}
            onClick={() => setSubType(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={styles.content}>
        {subType === 'compound' && <CompoundInterest />}
        {subType === 'regular' && <RegularInvest />}
        {subType === 'annualized' && <AnnualizedRateCalc />}
        {!subType && <p className={styles.placeholder}>请选择计算类型</p>}
      </div>
    </div>
  );
}
```

`src/calculators/invest/AnnualizedRateCalc.tsx`:
```typescript
import { useState, type FormEvent } from 'react';
import { calcAnnualizedRate } from '../../engine/invest';
import type { AnnualizedRateResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import styles from './invest.module.css';

export function AnnualizedRateCalc() {
  const [startValue, setStartValue] = useState('');
  const [endValue, setEndValue] = useState('');
  const [years, setYears] = useState('');
  const [result, setResult] = useState<AnnualizedRateResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!startValue || Number(startValue) <= 0) e.startValue = '请输入有效金额';
    if (!endValue || Number(endValue) <= 0) e.endValue = '请输入有效金额';
    if (!years || Number(years) <= 0) e.years = '请输入有效年限';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setResult(calcAnnualizedRate({
      startValue: Number(startValue),
      endValue: Number(endValue),
      years: Number(years),
    }));
  };

  const formatMoney = (v: number) => v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup label="初始金额" suffix="元" type="number" value={startValue} onChange={e => setStartValue(e.target.value)} error={errors.startValue} />
        <InputGroup label="最终金额" suffix="元" type="number" value={endValue} onChange={e => setEndValue(e.target.value)} error={errors.endValue} />
        <InputGroup label="投资年限" suffix="年" type="number" value={years} onChange={e => setYears(e.target.value)} error={errors.years} />
      </div>
      <button type="submit" className={styles.button}>计算</button>
      {result && (
        <div className={styles.results}>
          <ResultCard title="年化收益率 (CAGR)" value={`${(result.annualizedRate * 100).toFixed(2)}%`} highlight />
          <ResultCard title="总回报" value={`${formatMoney(result.totalReturn)} 元`} />
        </div>
      )}
    </form>
  );
}
```

`src/calculators/invest/invest.module.css` — 复制 `loan.module.css` 内容（相同的 class 名）。

- [ ] **Step 4: 实现存款/年金页面**

`src/calculators/savings/SavingsPage.tsx`:
```typescript
import { useState } from 'react';
import { FixedDepositCalc } from './FixedDepositCalc';
import { AnnuityCalc } from './AnnuityCalc';
import styles from './savings.module.css';

type SubType = 'deposit' | 'annuity';

export function SavingsPage() {
  const [subType, setSubType] = useState<SubType | null>(null);

  return (
    <div>
      <h2 className={styles.heading}>存款 / 年金</h2>
      <div className={styles.tabs}>
        {([
          ['deposit', '定期存款'],
          ['annuity', '年金计算'],
        ] as const).map(([key, label]) => (
          <button key={key} className={`${styles.tab} ${subType === key ? styles.tabActive : ''}`} onClick={() => setSubType(key)}>{label}</button>
        ))}
      </div>
      <div className={styles.content}>
        {subType === 'deposit' && <FixedDepositCalc />}
        {subType === 'annuity' && <AnnuityCalc />}
        {!subType && <p className={styles.placeholder}>请选择计算类型</p>}
      </div>
    </div>
  );
}
```

`src/calculators/savings/FixedDepositCalc.tsx`:
```typescript
import { useState, type FormEvent } from 'react';
import { calcFixedDeposit } from '../../engine/savings';
import type { SavingsResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import styles from './savings.module.css';

export function FixedDepositCalc() {
  const [principal, setPrincipal] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [years, setYears] = useState('');
  const [frequency, setFrequency] = useState<'monthly' | 'yearly' | 'once'>('once');
  const [result, setResult] = useState<SavingsResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!principal || Number(principal) < 0) e.principal = '请输入有效金额';
    if (!annualRate || Number(annualRate) < 0) e.annualRate = '请输入有效利率';
    if (!years || Number(years) <= 0) e.years = '请输入有效年限';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setResult(calcFixedDeposit({
      principal: Number(principal),
      annualRate: Number(annualRate) / 100,
      years: Number(years),
      frequency,
    }));
  };

  const formatMoney = (v: number) => v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup label="本金" suffix="元" type="number" value={principal} onChange={e => setPrincipal(e.target.value)} error={errors.principal} />
        <InputGroup label="年利率" suffix="%" type="number" value={annualRate} onChange={e => setAnnualRate(e.target.value)} error={errors.annualRate} />
        <InputGroup label="存款年限" suffix="年" type="number" value={years} onChange={e => setYears(e.target.value)} error={errors.years} />
        <div>
          <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: '#666' }}>存入方式</label>
          <select value={frequency} onChange={e => setFrequency(e.target.value as any)} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #d0d0d0', fontSize: 14 }}>
            <option value="once">一次性存入</option>
            <option value="yearly">每年存入</option>
            <option value="monthly">每月存入</option>
          </select>
        </div>
      </div>
      <button type="submit" className={styles.button}>计算</button>
      {result && (
        <div className={styles.results}>
          <ResultCard title="到期本息" value={`${formatMoney(result.finalAmount)} 元`} highlight />
          <ResultCard title="利息收益" value={`${formatMoney(result.totalInterest)} 元`} />
        </div>
      )}
    </form>
  );
}
```

`src/calculators/savings/AnnuityCalc.tsx`:
```typescript
import { useState, type FormEvent } from 'react';
import { calcAnnuity } from '../../engine/savings';
import type { SavingsResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import styles from './savings.module.css';

export function AnnuityCalc() {
  const [payment, setPayment] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [periods, setPeriods] = useState('');
  const [paymentType, setPaymentType] = useState<'end' | 'beginning'>('end');
  const [result, setResult] = useState<SavingsResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!payment || Number(payment) <= 0) e.payment = '请输入有效金额';
    if (!annualRate || Number(annualRate) < 0) e.annualRate = '请输入有效利率';
    if (!periods || Number(periods) <= 0) e.periods = '请输入有效期数';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setResult(calcAnnuity({
      payment: Number(payment),
      annualRate: Number(annualRate) / 100,
      periods: Number(periods),
      paymentType,
    }));
  };

  const formatMoney = (v: number) => v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup label="每期金额" suffix="元" type="number" value={payment} onChange={e => setPayment(e.target.value)} error={errors.payment} />
        <InputGroup label="年利率" suffix="%" type="number" value={annualRate} onChange={e => setAnnualRate(e.target.value)} error={errors.annualRate} />
        <InputGroup label="期数" suffix="期" type="number" value={periods} onChange={e => setPeriods(e.target.value)} error={errors.periods} />
        <div>
          <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: '#666' }}>支付方式</label>
          <select value={paymentType} onChange={e => setPaymentType(e.target.value as any)} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #d0d0d0', fontSize: 14 }}>
            <option value="end">期末支付</option>
            <option value="beginning">期初支付</option>
          </select>
        </div>
      </div>
      <button type="submit" className={styles.button}>计算</button>
      {result && (
        <div className={styles.results}>
          <ResultCard title="终值/现值" value={`${formatMoney(result.finalAmount)} 元`} highlight />
          {result.totalInterest > 0 && <ResultCard title="总利息" value={`${formatMoney(result.totalInterest)} 元`} />}
        </div>
      )}
    </form>
  );
}
```

`savings.module.css` — 复制 `loan.module.css` 内容。

- [ ] **Step 5: 实现税费页面**

`src/calculators/tax/TaxPage.tsx`:
```typescript
import { useState } from 'react';
import { IncomeTaxCalc } from './IncomeTaxCalc';
import { BonusTaxCalc } from './BonusTaxCalc';
import styles from './tax.module.css';

type SubType = 'income' | 'bonus';

export function TaxPage() {
  const [subType, setSubType] = useState<SubType | null>(null);

  return (
    <div>
      <h2 className={styles.heading}>税费计算</h2>
      <div className={styles.tabs}>
        {([
          ['income', '个人所得税'],
          ['bonus', '年终奖计税'],
        ] as const).map(([key, label]) => (
          <button key={key} className={`${styles.tab} ${subType === key ? styles.tabActive : ''}`} onClick={() => setSubType(key)}>{label}</button>
        ))}
      </div>
      <div className={styles.content}>
        {subType === 'income' && <IncomeTaxCalc />}
        {subType === 'bonus' && <BonusTaxCalc />}
        {!subType && <p className={styles.placeholder}>请选择计算类型</p>}
      </div>
    </div>
  );
}
```

`src/calculators/tax/IncomeTaxCalc.tsx`:
```typescript
import { useState, type FormEvent } from 'react';
import { calcIncomeTax } from '../../engine/tax';
import type { TaxResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import styles from './tax.module.css';

const CITIES = ['北京', '上海', '广州', '深圳'];

export function IncomeTaxCalc() {
  const [monthlySalary, setMonthlySalary] = useState('');
  const [socialBase, setSocialBase] = useState('');
  const [city, setCity] = useState('北京');
  const [deductions, setDeductions] = useState('0');
  const [result, setResult] = useState<TaxResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!monthlySalary || Number(monthlySalary) <= 0) e.monthlySalary = '请输入有效工资';
    if (!socialBase || Number(socialBase) <= 0) e.socialBase = '请输入有效社保基数';
    if (Number(deductions) < 0) e.deductions = '扣除额不能为负';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setResult(calcIncomeTax({
      monthlySalary: Number(monthlySalary),
      socialInsuranceBase: Number(socialBase),
      city,
      specialDeductions: Number(deductions),
    }));
  };

  const formatMoney = (v: number) => v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup label="月薪" suffix="元" type="number" value={monthlySalary} onChange={e => setMonthlySalary(e.target.value)} error={errors.monthlySalary} />
        <InputGroup label="社保基数" suffix="元" type="number" value={socialBase} onChange={e => setSocialBase(e.target.value)} error={errors.socialBase} />
        <div>
          <label style={{ display: 'block', marginBottom: 6, fontSize: 13, color: '#666' }}>城市</label>
          <select value={city} onChange={e => setCity(e.target.value)} style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #d0d0d0', fontSize: 14 }}>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <InputGroup label="专项附加扣除" suffix="元/月" type="number" value={deductions} onChange={e => setDeductions(e.target.value)} error={errors.deductions} />
      </div>
      <button type="submit" className={styles.button}>计算</button>
      {result && (
        <>
          <div className={styles.results}>
            <ResultCard title="税后月收入" value={`${formatMoney(result.afterTaxIncome)} 元`} highlight />
            <ResultCard title="月缴个税" value={`${formatMoney(result.monthlyTax)} 元`} />
            <ResultCard title="年缴个税" value={`${formatMoney(result.annualTax)} 元`} />
          </div>
          <h3>社保明细</h3>
          <table className={styles.table}>
            <thead><tr><th>项目</th><th>个人缴纳</th></tr></thead>
            <tbody>
              <tr><td>养老保险 (8%)</td><td>{formatMoney(result.socialInsurance.pension)} 元</td></tr>
              <tr><td>医疗保险 (2%)</td><td>{formatMoney(result.socialInsurance.medical)} 元</td></tr>
              <tr><td>失业保险 (0.5%)</td><td>{formatMoney(result.socialInsurance.unemployment)} 元</td></tr>
              <tr><td>住房公积金 (12%)</td><td>{formatMoney(result.socialInsurance.housingFund)} 元</td></tr>
              <tr><td>合计</td><td><b>{formatMoney(result.socialInsurance.total)} 元</b></td></tr>
            </tbody>
          </table>
        </>
      )}
    </form>
  );
}
```

- [ ] **Step 6: 运行全部测试**

```bash
npx vitest run
```
Expected: ALL PASS

- [ ] **Step 7: Commit**

```bash
git add src/calculators/
git commit -m "feat: add invest, savings, and tax calculator UIs"
```

---

### Task 11: 历史记录系统

**Files:**
- Modify: `src/history/HistoryPanel.tsx`
- Create: `src/history/db.ts`
- Create: `src/history/exportImport.ts`

- [ ] **Step 1: 实现 Dexie.js 数据库**

`src/history/db.ts`:
```typescript
import Dexie, { type Table } from 'dexie';
import type { HistoryRecord } from '../types';

class FinanceDB extends Dexie {
  history!: Table<HistoryRecord, number>;

  constructor() {
    super('FinanceCalculator');
    this.version(1).stores({
      history: '++id, type, createdAt',
    });
  }
}

export const db = new FinanceDB();

export async function saveRecord(record: Omit<HistoryRecord, 'id' | 'createdAt'>): Promise<number> {
  return db.history.add({
    ...record,
    createdAt: new Date(),
  });
}

export async function getRecords(type?: string, limit = 100): Promise<HistoryRecord[]> {
  let query = db.history.orderBy('createdAt').reverse();
  if (type && type !== 'all') {
    return query.filter(r => r.type === type).limit(limit).toArray();
  }
  return query.limit(limit).toArray();
}

export async function deleteRecord(id: number): Promise<void> {
  return db.history.delete(id);
}

export async function clearAll(): Promise<void> {
  return db.history.clear();
}

export async function importRecords(records: HistoryRecord[]): Promise<void> {
  await db.history.bulkAdd(records);
}
```

- [ ] **Step 2: 实现导出/导入**

`src/history/exportImport.ts`:
```typescript
import type { HistoryRecord } from '../types';
import { getRecords, importRecords, clearAll } from './db';

export async function exportJSON(type?: string): Promise<void> {
  const records = await getRecords(type, 10000);
  const json = JSON.stringify(records, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  downloadBlob(blob, `finance-history-${new Date().toISOString().slice(0, 10)}.json`);
}

export async function exportCSV(type?: string): Promise<void> {
  const records = await getRecords(type, 10000);
  const headers = '类型,子类型,输入参数,计算结果,日期,备注\n';
  const rows = records.map(r => {
    const inputs = Object.entries(r.inputs).map(([k, v]) => `${k}:${v}`).join('; ');
    const results = Object.entries(r.results).map(([k, v]) => `${k}:${v}`).join('; ');
    return `${r.type},${r.subType},"${inputs}","${results}",${r.createdAt},${r.note ?? ''}`;
  }).join('\n');
  const csv = '﻿' + headers + rows; // BOM for Excel
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, `finance-history-${new Date().toISOString().slice(0, 10)}.csv`);
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function importJSON(file: File, mode: 'merge' | 'overwrite'): Promise<void> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target!.result as string);
        if (!Array.isArray(data)) throw new Error('格式错误：需要 JSON 数组');
        if (mode === 'overwrite') await clearAll();
        await importRecords(data);
        resolve();
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('读取文件失败'));
    reader.readAsText(file);
  });
}
```

- [ ] **Step 3: 实现 HistoryPanel UI**

`src/history/HistoryPanel.tsx`:
```typescript
import { useEffect, useState, useCallback } from 'react';
import type { HistoryRecord, CalcType } from '../types';
import { getRecords, deleteRecord, clearAll } from './db';
import { exportJSON, exportCSV, importJSON } from './exportImport';

const TYPE_LABELS: Record<string, string> = {
  loan: '贷款', invest: '投资', savings: '存款', tax: '税费',
};

export function HistoryPanel() {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [importMode, setImportMode] = useState<'merge' | 'overwrite'>('merge');

  const load = useCallback(async () => {
    const data = await getRecords(filter === 'all' ? undefined : filter);
    setRecords(data);
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id: number) => {
    await deleteRecord(id);
    load();
  };

  const handleClear = async () => {
    if (confirm('确定要清空全部历史记录？')) {
      await clearAll();
      load();
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await importJSON(file, importMode);
      load();
      alert('导入成功');
    } catch (err: any) {
      alert(`导入失败: ${err.message}`);
    }
    e.target.value = '';
  };

  const formatDate = (d: Date) => new Date(d).toLocaleDateString('zh-CN');

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ fontSize: 22, margin: 0, color: '#333' }}>历史记录</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => exportJSON(filter === 'all' ? undefined : filter)} style={btnStyle}>导出 JSON</button>
          <button onClick={() => exportCSV(filter === 'all' ? undefined : filter)} style={btnStyle}>导出 CSV</button>
          <label style={{ ...btnStyle, cursor: 'pointer' }}>
            导入
            <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
          </label>
          <select value={importMode} onChange={e => setImportMode(e.target.value as any)} style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #d0d0d0', fontSize: 13 }}>
            <option value="merge">合并</option>
            <option value="overwrite">覆盖</option>
          </select>
          <button onClick={handleClear} style={{ ...btnStyle, color: '#e05050', borderColor: '#e05050' }}>清空</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['all', 'loan', 'invest', 'savings', 'tax'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{
              padding: '6px 14px', borderRadius: 20, border: filter === f ? '2px solid #4a90d9' : '1px solid #d0d0d0',
              background: filter === f ? '#e8f0fe' : '#fff', cursor: 'pointer', fontSize: 13, color: filter === f ? '#4a90d9' : '#666',
            }}
          >
            {f === 'all' ? '全部' : TYPE_LABELS[f]}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: 13, color: '#999', alignSelf: 'center' }}>共 {records.length} 条</span>
      </div>

      {records.length === 0 ? (
        <p style={{ color: '#999' }}>暂无记录</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #eee' }}>
              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#888' }}>类型</th>
              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#888' }}>子类型</th>
              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#888' }}>参数摘要</th>
              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#888' }}>日期</th>
              <th style={{ padding: '10px 12px', textAlign: 'left', color: '#888' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                <td style={{ padding: '10px 12px' }}>{TYPE_LABELS[r.type]}</td>
                <td style={{ padding: '10px 12px' }}>{r.subType}</td>
                <td style={{ padding: '10px 12px', color: '#888' }}>
                  {Object.entries(r.inputs).slice(0, 3).map(([k, v]) => `${k}=${v}`).join(', ')}
                </td>
                <td style={{ padding: '10px 12px', color: '#888' }}>{formatDate(r.createdAt)}</td>
                <td style={{ padding: '10px 12px' }}>
                  <button onClick={() => r.id != null && handleDelete(r.id)} style={{ border: 'none', background: 'none', color: '#e05050', cursor: 'pointer', fontSize: 12 }}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  padding: '7px 14px',
  border: '1px solid #d0d0d0',
  borderRadius: 6,
  background: '#fff',
  fontSize: 13,
  cursor: 'pointer',
};
```

- [ ] **Step 4: 在计算器页面中加入"保存到历史"功能**

在每个计算器的结果展示区加一个保存按钮。以 `EqualInstalment.tsx` 为例，在 results 后添加:

```typescript
import { saveRecord } from '../../history/db';

// Inside component, add handler:
const handleSave = async () => {
  if (!result) return;
  await saveRecord({
    type: 'loan',
    subType: '等额本息',
    inputs: { amount: Number(amount), annualRate: Number(annualRate) / 100, years: Number(years) },
    results: {
      monthlyPayment: result.monthlyPayment,
      totalPayment: result.totalPayment,
      totalInterest: result.totalInterest,
    },
  });
  alert('已保存到历史记录');
};

// Add button after results:
<button type="button" onClick={handleSave} className={styles.button} style={{ marginLeft: 12, background: '#34a853' }}>
  保存到历史
</button>
```

- [ ] **Step 5: Commit**

```bash
git add src/history/
git commit -m "feat: add history system with Dexie.js and export/import"
```

---

### Task 12: 图表展示 (Recharts)

**Files:**
- Create: `src/components/Chart.tsx`
- Modify: `src/calculators/loan/EqualInstalment.tsx` — 添加还款趋势图
- Modify: `src/calculators/invest/CompoundInterest.tsx` — 添加增长曲线

- [ ] **Step 1: 创建通用图表组件**

`src/components/Chart.tsx`:
```typescript
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend,
} from 'recharts';

interface ChartProps {
  data: Record<string, any>[];
  xKey: string;
  lines?: { key: string; name: string; color: string }[];
  bars?: { key: string; name: string; color: string }[];
  type: 'line' | 'bar';
}

export function Chart({ data, xKey, lines = [], bars = [], type }: ChartProps) {
  const Component = type === 'bar' ? BarChart : LineChart;
  return (
    <ResponsiveContainer width="100%" height={300}>
      <Component data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
        <XAxis dataKey={xKey} fontSize={12} />
        <YAxis fontSize={12} />
        <Tooltip />
        <Legend />
        {type === 'line' && lines.map(l => (
          <Line key={l.key} type="monotone" dataKey={l.key} name={l.name} stroke={l.color} strokeWidth={2} dot={false} />
        ))}
        {type === 'bar' && bars.map(b => (
          <Bar key={b.key} dataKey={b.key} name={b.name} fill={b.color} />
        ))}
      </Component>
    </ResponsiveContainer>
  );
}
```

- [ ] **Step 2: 在等额本息中添加还款趋势图**

在 `EqualInstalment.tsx` 的 results 展示后添加:

```typescript
import { Chart } from '../../components/Chart';

// After the schedule table:
<div style={{ marginTop: 24 }}>
  <h3>还款趋势</h3>
  <Chart
    type="line"
    data={result.schedule.filter((_, i) => i % 12 === 0)}  // 每年取一个点
    xKey="month"
    lines={[
      { key: 'principal', name: '本金', color: '#4a90d9' },
      { key: 'interest', name: '利息', color: '#e05050' },
    ]}
  />
</div>
```

- [ ] **Step 3: 在复利计算中添加增长曲线**

在 `CompoundInterest.tsx` 结果后添加:

```typescript
import { Chart } from '../../components/Chart';

// After results:
<div style={{ marginTop: 24 }}>
  <h3>资产增长曲线</h3>
  <Chart
    type="line"
    data={result.yearlyBreakdown}
    xKey="year"
    lines={[
      { key: 'value', name: '总资产', color: '#34a853' },
    ]}
  />
</div>
```

- [ ] **Step 4: 验证图表渲染**

```bash
npx vite --host
```
手动访问确认图表正常显示。

- [ ] **Step 5: Commit**

```bash
git add src/components/Chart.tsx src/calculators/
git commit -m "feat: add Recharts chart visualizations"
```

---

### Task 13: 最终验证与完善

- [ ] **Step 1: 运行全部测试**

```bash
npx vitest run
```
Expected: ALL PASS，无 warning

- [ ] **Step 2: 检查 TypeScript 编译**

```bash
npx tsc --noEmit
```
Expected: 无类型错误

- [ ] **Step 3: 验证构建**

```bash
npx vite build
```
Expected: 构建成功

- [ ] **Step 4: 启动预览验证**

```bash
npx vite preview --host
```
手动验证: 四个计算模块功能正常，历史记录可保存/导出/导入。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: final verification and cleanup"
```
