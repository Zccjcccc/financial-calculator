import { useState, type FormEvent } from 'react';
import { calcAnnuity } from '../../engine/savings';
import type { SavingsResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import { saveRecord } from '../../history/db';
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
    if (!payment || Number(payment) <= 0) e.payment = '请输入正数金额';
    if (!annualRate || Number(annualRate) < 0) e.annualRate = '请输入有效利率';
    if (!periods || Number(periods) <= 0 || !Number.isInteger(Number(periods))) e.periods = '请输入正整数期数';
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

  const handleSave = async () => {
    if (!result) return;
    await saveRecord({
      type: 'savings',
      subType: '年金计算',
      inputs: { principal: 0, annualRate: Number(annualRate) / 100, years: Number(periods), frequency: 'yearly' },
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
          label="每期金额" suffix="元" type="number"
          value={payment} onChange={e => setPayment(e.target.value)}
          error={errors.payment} placeholder="如 10000"
        />
        <InputGroup
          label="年利率" suffix="%" type="number"
          value={annualRate} onChange={e => setAnnualRate(e.target.value)}
          error={errors.annualRate} placeholder="如 3"
        />
        <InputGroup
          label="期数" suffix="期" type="number"
          value={periods} onChange={e => setPeriods(e.target.value)}
          error={errors.periods} placeholder="如 10"
        />
        <div className={styles.selectWrapper}>
          <label className={styles.selectLabel}>支付方式</label>
          <select
            className={styles.select}
            value={paymentType}
            onChange={e => setPaymentType(e.target.value as 'end' | 'beginning')}
          >
            <option value="end">期末支付</option>
            <option value="beginning">期初支付</option>
          </select>
        </div>
      </div>
      <button type="submit" className={styles.button}>计算</button>

      {result && (
        <>
          <div className={styles.results}>
            <ResultCard title="终值 / 现值" value={`${formatMoney(result.finalAmount)} 元`} highlight />
            <ResultCard title="总利息" value={`${formatMoney(result.totalInterest)} 元`} />
          </div>
          <button type="button" onClick={handleSave} className={styles.button} style={{ marginLeft: 12, background: '#34a853' }}>
            保存到历史
          </button>
        </>
      )}
    </form>
  );
}
