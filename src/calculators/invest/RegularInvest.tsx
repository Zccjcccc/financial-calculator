import { useState, type FormEvent } from 'react';
import { calcRegularInvest } from '../../engine/invest';
import type { RegularInvestResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import { saveRecord } from '../../history/db';
import { Chart } from '../../components/Chart';
import styles from './invest.module.css';

export function RegularInvest() {
  const [principal, setPrincipal] = useState('');
  const [annualRate, setAnnualRate] = useState('');
  const [years, setYears] = useState('');
  const [monthlyContribution, setMonthlyContribution] = useState('');
  const [result, setResult] = useState<RegularInvestResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!principal || Number(principal) < 0) e.principal = '请输入有效金额';
    if (!annualRate || Number(annualRate) < 0) e.annualRate = '请输入有效利率';
    if (!years || Number(years) <= 0 || !Number.isInteger(Number(years))) e.years = '请输入整数年限';
    if (!monthlyContribution || Number(monthlyContribution) <= 0) e.monthlyContribution = '请输入正数金额';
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

  const handleSave = async () => {
    if (!result) return;
    await saveRecord({
      type: 'invest',
      subType: '定投计算',
      inputs: { principal: Number(principal), annualRate: Number(annualRate) / 100, years: Number(years) },
      results: { futureValue: result.futureValue, totalInvested: result.totalInvested, totalEarnings: result.totalEarnings, yearlyBreakdown: result.yearlyBreakdown },
    });
    alert('已保存到历史记录');
  };

  const formatMoney = (v: number) =>
    v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup
          label="初始本金" suffix="元" type="number"
          value={principal} onChange={e => setPrincipal(e.target.value)}
          error={errors.principal} placeholder="如 0"
        />
        <InputGroup
          label="年化收益率" suffix="%" type="number"
          value={annualRate} onChange={e => setAnnualRate(e.target.value)}
          error={errors.annualRate} placeholder="如 5"
        />
        <InputGroup
          label="投资年限" suffix="年" type="number"
          value={years} onChange={e => setYears(e.target.value)}
          error={errors.years} placeholder="如 10"
        />
        <InputGroup
          label="每月定投额" suffix="元" type="number"
          value={monthlyContribution} onChange={e => setMonthlyContribution(e.target.value)}
          error={errors.monthlyContribution} placeholder="如 5000"
        />
      </div>
      <button type="submit" className={styles.button}>计算</button>

      {result && (
        <>
          <div className={styles.results}>
            <ResultCard title="到期总额" value={`${formatMoney(result.futureValue)} 元`} highlight />
            <ResultCard title="总投入" value={`${formatMoney(result.totalInvested)} 元`} />
            <ResultCard title="总收益" value={`${formatMoney(result.totalEarnings)} 元`} />
          </div>
          <h3>每年明细</h3>
          <table className={styles.table}>
            <thead>
              <tr><th>年份</th><th>年末价值</th><th>累计投入</th><th>累计收益</th></tr>
            </thead>
            <tbody>
              {result.yearlyBreakdown.map(row => (
                <tr key={row.year}>
                  <td>{row.year}</td>
                  <td>{formatMoney(row.value)}</td>
                  <td>{formatMoney(row.invested)}</td>
                  <td>{formatMoney(row.earnings)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: 24 }}>
            <h3>资产增长 vs 总投入</h3>
            <Chart
              type="line"
              data={result.yearlyBreakdown}
              xKey="year"
              lines={[
                { key: 'value', name: '资产总值', color: '#34a853' },
                { key: 'invested', name: '总投入', color: '#4a90d9' },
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
