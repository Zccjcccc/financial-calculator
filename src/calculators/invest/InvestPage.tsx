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
        <button
          className={`${styles.tab} ${subType === 'compound' ? styles.tabActive : ''}`}
          onClick={() => setSubType('compound')}
        >
          复利终值
        </button>
        <button
          className={`${styles.tab} ${subType === 'regular' ? styles.tabActive : ''}`}
          onClick={() => setSubType('regular')}
        >
          定投收益
        </button>
        <button
          className={`${styles.tab} ${subType === 'annualized' ? styles.tabActive : ''}`}
          onClick={() => setSubType('annualized')}
        >
          年化收益率
        </button>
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
