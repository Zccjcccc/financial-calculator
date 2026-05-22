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
        <button
          className={`${styles.tab} ${subType === 'income' ? styles.tabActive : ''}`}
          onClick={() => setSubType('income')}
        >
          个人所得税
        </button>
        <button
          className={`${styles.tab} ${subType === 'bonus' ? styles.tabActive : ''}`}
          onClick={() => setSubType('bonus')}
        >
          年终奖计税
        </button>
      </div>
      <div className={styles.content}>
        {subType === 'income' && <IncomeTaxCalc />}
        {subType === 'bonus' && <BonusTaxCalc />}
        {!subType && <p className={styles.placeholder}>请选择计算类型</p>}
      </div>
    </div>
  );
}
