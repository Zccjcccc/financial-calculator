import { useState, type FormEvent } from 'react';
import { calcFixedDeposit } from '../../engine/savings';
import type { SavingsResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import { saveRecord } from '../../history/db';
import styles from './savings.module.css';

export function FixedDepositCalc() {
  const [principal, setPrincipal] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [years, setYears] = useState('');
  const [frequency, setFrequency] = useState<'once' | 'yearly' | 'monthly'>('once');
  const [result, setResult] = useState<SavingsResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!principal || Number(principal) <= 0) e.principal = '请输入正数金额';
    if (!annualRate || Number(annualRate) < 0) e.annualRate = '请输入有效利率';
    if (!years || Number(years) <= 0) e.years = '请输入正数年数';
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

  const handleSave = async () => {
    if (!result) return;
    await saveRecord({
      type: 'savings',
      subType: '固定存款',
      inputs: { principal: Number(principal), annualRate: Number(annualRate) / 100, years: Number(years), frequency },
      results: { finalAmount: result.finalAmount, totalInterest: result.totalInterest },
    });
    alert('已保存到历史记录');
  };

  const formatMoney = (v: number) =>
    v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup
          label="本金" suffix="元" type="number"
          value={principal} onChange={e => setPrincipal(e.target.value)}
          error={errors.principal} placeholder="如 100000"
        />
        <InputGroup
          label="年利率" suffix="%" type="number"
          value={annualRate} onChange={e => setAnnualRate(e.target.value)}
          error={errors.annualRate} placeholder="如 2.5"
        />
        <InputGroup
          label="存款年限" suffix="年" type="number"
          value={years} onChange={e => setYears(e.target.value)}
          error={errors.years} placeholder="如 5"
        />
        <div className={styles.selectWrapper}>
          <label className={styles.selectLabel}>存入方式</label>
          <select
            className={styles.select}
            value={frequency}
            onChange={e => setFrequency(e.target.value as 'once' | 'yearly' | 'monthly')}
          >
            <option value="once">一次性存入</option>
            <option value="yearly">每年存入</option>
            <option value="monthly">每月存入</option>
          </select>
        </div>
      </div>
      <button type="submit" className={styles.button}>计算</button>

      {result && (
        <>
          <div className={styles.results}>
            <ResultCard title="到期本息" value={`${formatMoney(result.finalAmount)} 元`} highlight />
            <ResultCard title="利息收益" value={`${formatMoney(result.totalInterest)} 元`} />
          </div>
          <button type="button" onClick={handleSave} className={styles.button} style={{ marginLeft: 12, background: '#34a853' }}>
            保存到历史
          </button>
        </>
      )}
    </form>
  );
}
