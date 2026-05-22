import { useState, type FormEvent } from 'react';
import { calcEqualPrincipal } from '../../engine/loan';
import type { EqualPrincipalResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import { saveRecord } from '../../history/db';
import { Chart } from '../../components/Chart';
import styles from './loan.module.css';

export function EqualPrincipal() {
  const [amount, setAmount] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [years, setYears] = useState('');
  const [result, setResult] = useState<EqualPrincipalResult | null>(null);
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
    setResult(calcEqualPrincipal({
      amount: Number(amount),
      annualRate: Number(annualRate) / 100,
      years: Number(years),
    }));
  };

  const handleSave = async () => {
    if (!result) return;
    await saveRecord({
      type: 'loan',
      subType: '等额本金',
      inputs: { amount: Number(amount), annualRate: Number(annualRate) / 100, years: Number(years) },
      results: { firstMonthlyPayment: result.firstMonthlyPayment, lastMonthlyPayment: result.lastMonthlyPayment, totalPayment: result.totalPayment, totalInterest: result.totalInterest, schedule: result.schedule },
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
      </div>
      <button type="submit" className={styles.button}>计算</button>

      {result && (
        <>
          <div className={styles.results}>
            <ResultCard title="首月月供" value={`${formatMoney(result.firstMonthlyPayment)} 元`} highlight />
            <ResultCard title="末月月供" value={`${formatMoney(result.lastMonthlyPayment)} 元`} />
            <ResultCard title="还款总额" value={`${formatMoney(result.totalPayment)} 元`} />
            <ResultCard title="利息总额" value={`${formatMoney(result.totalInterest)} 元`} />
          </div>
          <h3>还款计划表（前12期）</h3>
          <table className={styles.table}>
            <thead>
              <tr><th>期数</th><th>月供</th><th>本金</th><th>利息</th><th>剩余本金</th></tr>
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
          <div style={{ marginTop: 24 }}>
            <h3>每月还款详情（前12期）</h3>
            <Chart
              type="bar"
              data={result.schedule.slice(0, 12)}
              xKey="month"
              bars={[
                { key: 'principal', name: '本金', color: '#4a90d9' },
                { key: 'interest', name: '利息', color: '#e05050' },
              ]}
            />
          </div>
          <button type="button" onClick={handleSave} className={styles.button} style={{ marginLeft: 12, background: '#34a853' }}>
            保存到历史
          </button>
        </>
      )}
    </form>
  );
}
