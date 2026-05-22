import styles from './Sidebar.module.css';

export type CalcPage = 'loan' | 'invest' | 'savings' | 'tax' | 'history';

interface SidebarProps {
  activePage: CalcPage;
  onNavigate: (page: CalcPage) => void;
}

const MENU_ITEMS: { key: CalcPage; label: string }[] = [
  { key: 'loan', label: '贷款计算' },
  { key: 'invest', label: '投资理财' },
  { key: 'savings', label: '存款/年金' },
  { key: 'tax', label: '税费计算' },
];

export function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <nav className={styles.nav}>
      <h1 className={styles.title}>金融计算器</h1>
      <ul className={styles.menu}>
        {MENU_ITEMS.map((item) => (
          <li key={item.key}
            className={`${styles.item} ${activePage === item.key ? styles.active : ''}`}
            onClick={() => onNavigate(item.key)}>
            {item.label}
          </li>
        ))}
      </ul>
      <div className={styles.divider} />
      <ul className={styles.menu}>
        <li className={`${styles.item} ${activePage === 'history' ? styles.active : ''}`}
            onClick={() => onNavigate('history')}>
          历史记录
        </li>
      </ul>
    </nav>
  );
}
