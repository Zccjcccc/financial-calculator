import { useState, type FormEvent } from 'react';
import { calcAnnualizedRate } from '../../engine/invest';
import type { AnnualizedRateResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import { saveRecord } from '../../history/db';
import styles from './invest.module.css';

export function AnnualizedRateCalc() {
  const [startValue, setStartValue] = useState('');
  const [endValue, setEndValue] = useState('');
  const [years, setYears] = useState('');
  const [result, setResult] = useState<AnnualizedRateResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!startValue || Number(startValue) <= 0) e.startValue = '请输入正数金额';
    if (!endValue || Number(endValue) <= 0) e.endValue = '请输入正数金额';
    if (!years || Number(years) <= 0) e.years = '请输入正数年数';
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

  const handleSave = async () => {
    if (!result) return;
    await saveRecord({
      type: 'invest',
      subType: '年化收益率',
      inputs: { principal: Number(startValue), annualRate: 0, years: Number(years) },
      results: { annualizedRate: result.annualizedRate, totalReturn: result.totalReturn, cagr: result.cagr },
    });
    alert('已保存到历史记录');
  };

  const formatMoney = (v: number) =>
    v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup
          label="初始金额" suffix="元" type="number"
          value={startValue} onChange={e => setStartValue(e.target.value)}
          error={errors.startValue} placeholder="如 100000"
        />
        <InputGroup
          label="最终金额" suffix="元" type="number"
          value={endValue} onChange={e => setEndValue(e.target.value)}
          error={errors.endValue} placeholder="如 200000"
        />
        <InputGroup
          label="投资年限" suffix="年" type="number"
          value={years} onChange={e => setYears(e.target.value)}
          error={errors.years} placeholder="如 5"
        />
      </div>
      <button type="submit" className={styles.button}>计算</button>

      {result && (
        <>
          <div className={styles.results}>
            <ResultCard title="年化收益率 (CAGR)" value={`${(result.cagr * 100).toFixed(2)}%`} highlight />
            <ResultCard title="总回报" value={`${formatMoney(result.totalReturn)} 元`} />
          </div>
          <button type="button" onClick={handleSave} className={styles.button} style={{ marginLeft: 12, background: '#34a853' }}>
            保存到历史
          </button>
        </>
      )}
    </form>
  );
}
