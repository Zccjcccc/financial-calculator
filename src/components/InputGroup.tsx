import type { InputHTMLAttributes } from 'react';
import styles from './InputGroup.module.css';

interface InputGroupProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  suffix?: string;
  error?: string;
}

export function InputGroup({ label, suffix, error, ...inputProps }: InputGroupProps) {
  return (
    <div className={styles.group}>
      <label className={styles.label}>{label}</label>
      <div className={styles.inputRow}>
        <input className={`${styles.input} ${error ? styles.inputError : ''}`} {...inputProps} />
        {suffix && <span className={styles.suffix}>{suffix}</span>}
      </div>
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}
