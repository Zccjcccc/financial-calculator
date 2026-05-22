import { useState } from 'react';
import { FixedDepositCalc } from './FixedDepositCalc';
import { AnnuityCalc } from './AnnuityCalc';
import styles from './savings.module.css';

type SubType = 'fixed' | 'annuity';

export function SavingsPage() {
  const [subType, setSubType] = useState<SubType | null>(null);

  return (
    <div>
      <h2 className={styles.heading}>存款 / 年金</h2>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${subType === 'fixed' ? styles.tabActive : ''}`}
          onClick={() => setSubType('fixed')}
        >
          定期存款
        </button>
        <button
          className={`${styles.tab} ${subType === 'annuity' ? styles.tabActive : ''}`}
          onClick={() => setSubType('annuity')}
        >
          年金计算
        </button>
      </div>
      <div className={styles.content}>
        {subType === 'fixed' && <FixedDepositCalc />}
        {subType === 'annuity' && <AnnuityCalc />}
        {!subType && <p className={styles.placeholder}>请选择计算类型</p>}
      </div>
    </div>
  );
}
