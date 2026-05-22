import { useState, type FormEvent } from 'react';
import { calcPrepayment } from '../../engine/loan';
import type { PrepaymentResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import { saveRecord } from '../../history/db';
import styles from './loan.module.css';

export function Prepayment() {
  const [amount, setAmount] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [years, setYears] = useState('');
  const [prepayAmount, setPrepayAmount] = useState('');
  const [prepayMonth, setPrepayMonth] = useState('');
  const [result, setResult] = useState<PrepaymentResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!amount || Number(amount) <= 0) e.amount = '请输入正数金额';
    if (!annualRate || Number(annualRate) < 0) e.annualRate = '请输入有效利率';
    if (!years || Number(years) <= 0 || !Number.isInteger(Number(years))) e.years = '请输入整数年限';
    if (!prepayAmount || Number(prepayAmount) <= 0) e.prepayAmount = '请输入正数金额';
    if (!prepayMonth || Number(prepayMonth) <= 0 || !Number.isInteger(Number(prepayMonth))) e.prepayMonth = '请输入整数月份';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setResult(calcPrepayment({
      amount: Number(amount),
      annualRate: Number(annualRate) / 100,
      years: Number(years),
      prepayAmount: Number(prepayAmount),
      prepayMonth: Number(prepayMonth),
    }));
  };

  const handleSave = async () => {
    if (!result) return;
    await saveRecord({
      type: 'loan',
      subType: '提前还款',
      inputs: { amount: Number(amount), annualRate: Number(annualRate) / 100, years: Number(years) },
      results: { interestSaved: result.interestSaved, monthsShortened: result.monthsShortened, originalTotalInterest: result.originalTotalInterest, newTotalInterest: result.newTotalInterest },
    });
    alert('已保存到历史记录');
  };

  const formatMoney = (v: number) =>
    v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup
          label="贷款金额" suffix="元" type="number"
          value={amount} onChange={e => setAmount(e.target.value)}
          error={errors.amount} placeholder="如 1000000"
        />
        <InputGroup
          label="年利率" suffix="%" type="number"
          value={annualRate} onChange={e => setAnnualRate(e.target.value)}
          error={errors.annualRate} placeholder="如 3.5"
        />
        <InputGroup
          label="贷款年限" suffix="年" type="number"
          value={years} onChange={e => setYears(e.target.value)}
          error={errors.years} placeholder="如 30"
        />
        <InputGroup
          label="提前还款金额" suffix="元" type="number"
          value={prepayAmount} onChange={e => setPrepayAmount(e.target.value)}
          error={errors.prepayAmount} placeholder="如 200000"
        />
        <InputGroup
          label="提前还款月份" suffix="月" type="number"
          value={prepayMonth} onChange={e => setPrepayMonth(e.target.value)}
          error={errors.prepayMonth} placeholder="如 12"
        />
      </div>
      <button type="submit" className={styles.button}>计算</button>

      {result && (
        <>
          <div className={styles.results}>
            <ResultCard title="节省利息" value={`${formatMoney(result.interestSaved)} 元`} highlight />
            <ResultCard title="缩短月数" value={`${result.monthsShortened} 个月`} />
            <ResultCard title="原利息总额" value={`${formatMoney(result.originalTotalInterest)} 元`} />
            <ResultCard title="新利息总额" value={`${formatMoney(result.newTotalInterest)} 元`} />
          </div>
          <button type="button" onClick={handleSave} className={styles.button} style={{ marginLeft: 12, background: '#34a853' }}>
            保存到历史
          </button>
        </>
      )}
    </form>
  );
}
