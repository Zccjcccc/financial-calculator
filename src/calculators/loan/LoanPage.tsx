import { useState } from 'react';
import { EqualInstalment } from './EqualInstalment';
import { EqualPrincipal } from './EqualPrincipal';
import { Prepayment } from './Prepayment';
import styles from './loan.module.css';

type SubType = 'instalment' | 'principal' | 'prepayment';

export function LoanPage() {
  const [subType, setSubType] = useState<SubType | null>(null);

  return (
    <div>
      <h2 className={styles.heading}>贷款计算</h2>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${subType === 'instalment' ? styles.tabActive : ''}`}
          onClick={() => setSubType('instalment')}
        >
          等额本息
        </button>
        <button
          className={`${styles.tab} ${subType === 'principal' ? styles.tabActive : ''}`}
          onClick={() => setSubType('principal')}
        >
          等额本金
        </button>
        <button
          className={`${styles.tab} ${subType === 'prepayment' ? styles.tabActive : ''}`}
          onClick={() => setSubType('prepayment')}
        >
          提前还款
        </button>
      </div>
      <div className={styles.content}>
        {subType === 'instalment' && <EqualInstalment />}
        {subType === 'principal' && <EqualPrincipal />}
        {subType === 'prepayment' && <Prepayment />}
        {!subType && <p className={styles.placeholder}>请选择计算类型</p>}
      </div>
    </div>
  );
}
