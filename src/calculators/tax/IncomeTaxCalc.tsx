import { useState, type FormEvent } from 'react';
import { calcIncomeTax } from '../../engine/tax';
import type { TaxResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import { saveRecord } from '../../history/db';
import styles from './tax.module.css';

const CITIES = ['北京', '上海', '广州', '深圳'];

export function IncomeTaxCalc() {
  const [monthlySalary, setMonthlySalary] = useState('');
  const [socialInsuranceBase, setSocialInsuranceBase] = useState('');
  const [city, setCity] = useState('北京');
  const [specialDeductions, setSpecialDeductions] = useState('');
  const [result, setResult] = useState<TaxResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!monthlySalary || Number(monthlySalary) <= 0) e.monthlySalary = '请输入正数月薪';
    if (!socialInsuranceBase || Number(socialInsuranceBase) <= 0) e.socialInsuranceBase = '请输入正数基数';
    if (specialDeductions && Number(specialDeductions) < 0) e.specialDeductions = '不能为负';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setResult(calcIncomeTax({
      monthlySalary: Number(monthlySalary),
      socialInsuranceBase: Number(socialInsuranceBase),
      city,
      specialDeductions: specialDeductions ? Number(specialDeductions) : 0,
    }));
  };

  const handleSave = async () => {
    if (!result) return;
    await saveRecord({
      type: 'tax',
      subType: '个税计算',
      inputs: { monthlySalary: Number(monthlySalary), socialInsuranceBase: Number(socialInsuranceBase), city, specialDeductions: specialDeductions ? Number(specialDeductions) : 0 },
      results: { monthlyTax: result.monthlyTax, annualTax: result.annualTax, afterTaxIncome: result.afterTaxIncome, socialInsurance: result.socialInsurance },
    });
    alert('已保存到历史记录');
  };

  const formatMoney = (v: number) =>
    v.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <form onSubmit={handleSubmit}>
      <div className={styles.formGrid}>
        <InputGroup
          label="月薪" suffix="元" type="number"
          value={monthlySalary} onChange={e => setMonthlySalary(e.target.value)}
          error={errors.monthlySalary} placeholder="如 20000"
        />
        <InputGroup
          label="社保基数" suffix="元" type="number"
          value={socialInsuranceBase} onChange={e => setSocialInsuranceBase(e.target.value)}
          error={errors.socialInsuranceBase} placeholder="如 15000"
        />
        <div className={styles.selectWrapper}>
          <label className={styles.selectLabel}>城市</label>
          <select className={styles.select} value={city} onChange={e => setCity(e.target.value)}>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <InputGroup
          label="专项附加扣除" suffix="元" type="number"
          value={specialDeductions} onChange={e => setSpecialDeductions(e.target.value)}
          error={errors.specialDeductions} placeholder="如 3000"
        />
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
            <thead>
              <tr><th>项目</th><th>月缴金额</th></tr>
            </thead>
            <tbody>
              <tr><td>养老保险</td><td>{formatMoney(result.socialInsurance.pension)}</td></tr>
              <tr><td>医疗保险</td><td>{formatMoney(result.socialInsurance.medical)}</td></tr>
              <tr><td>失业保险</td><td>{formatMoney(result.socialInsurance.unemployment)}</td></tr>
              <tr><td>住房公积金</td><td>{formatMoney(result.socialInsurance.housingFund)}</td></tr>
              <tr><td><strong>合计</strong></td><td><strong>{formatMoney(result.socialInsurance.total)}</strong></td></tr>
            </tbody>
          </table>
          <button type="button" onClick={handleSave} className={styles.button} style={{ marginLeft: 12, background: '#34a853' }}>
            保存到历史
          </button>
        </>
      )}
    </form>
  );
}
