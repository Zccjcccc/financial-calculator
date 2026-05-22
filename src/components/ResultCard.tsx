import type { ReactNode } from 'react';
import styles from './ResultCard.module.css';

interface ResultCardProps {
  title: string;
  value: string | number;
  highlight?: boolean;
  children?: ReactNode;
}

export function ResultCard({ title, value, highlight, children }: ResultCardProps) {
  return (
    <div className={`${styles.card} ${highlight ? styles.highlight : ''}`}>
      <span className={styles.title}>{title}</span>
      <span className={styles.value}>{value}</span>
      {children}
    </div>
  );
}
