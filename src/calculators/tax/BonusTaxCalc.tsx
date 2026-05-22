import { useState, type FormEvent } from 'react';
import { calcBonusTax } from '../../engine/tax';
import type { BonusTaxResult } from '../../types';
import { InputGroup } from '../../components/InputGroup';
import { ResultCard } from '../../components/ResultCard';
import { saveRecord } from '../../history/db';
import styles from './tax.module.css';

const CITIES = ['北京', '上海', '广州', '深圳'];

export function BonusTaxCalc() {
  const [monthlySalary, setMonthlySalary] = useState('');
  const [yearEndBonus, setYearEndBonus] = useState('');
  const [socialInsuranceBase, setSocialInsuranceBase] = useState('');
  const [city, setCity] = useState('北京');
  const [specialDeductions, setSpecialDeductions] = useState('');
  const [result, setResult] = useState<BonusTaxResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!monthlySalary || Number(monthlySalary) <= 0) e.monthlySalary = '请输入正数月薪';
    if (!yearEndBonus || Number(yearEndBonus) <= 0) e.yearEndBonus = '请输入正数奖金';
    if (!socialInsuranceBase || Number(socialInsuranceBase) <= 0) e.socialInsuranceBase = '请输入正数基数';
    if (specialDeductions && Number(specialDeductions) < 0) e.specialDeductions = '不能为负';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setResult(calcBonusTax({
      monthlySalary: Number(monthlySalary),
      yearEndBonus: Number(yearEndBonus),
      socialInsuranceBase: Number(socialInsuranceBase),
      city,
      specialDeductions: specialDeductions ? Number(specialDeductions) : 0,
    }));
  };

  const handleSave = async () => {
    if (!result) return;
    await saveRecord({
      type: 'tax',
      subType: '年终奖税',
      inputs: { monthlySalary: Number(monthlySalary), socialInsuranceBase: Number(socialInsuranceBase), city, specialDeductions: specialDeductions ? Number(specialDeductions) : 0 },
      results: { separateMethod: result.separateMethod, combinedMethod: result.combinedMethod, recommendation: result.recommendation },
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
          label="年终奖金额" suffix="元" type="number"
          value={yearEndBonus} onChange={e => setYearEndBonus(e.target.value)}
          error={errors.yearEndBonus} placeholder="如 50000"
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
            <ResultCard
              title={`单独计税（${result.recommendation === 'separate' ? '推荐' : ''}）`}
              value={`税额 ${formatMoney(result.separateMethod.tax)} 元 / 税后 ${formatMoney(result.separateMethod.afterTax)} 元`}
              highlight={result.recommendation === 'separate'}
            />
            <ResultCard
              title={`合并计税（${result.recommendation === 'combined' ? '推荐' : ''}）`}
              value={`税额 ${formatMoney(result.combinedMethod.tax)} 元 / 税后 ${formatMoney(result.combinedMethod.afterTax)} 元`}
              highlight={result.recommendation === 'combined'}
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
