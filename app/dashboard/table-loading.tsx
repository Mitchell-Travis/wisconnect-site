import type { ReactNode } from 'react';
import DataState from './data-state';
import styles from './dashboard.module.css';

export default function TableLoading({ columns, title }: { columns: ReactNode; title: string }) {
  return <div className={styles.tableLoading}>
    <div className={styles.memberTableScroll} aria-hidden="true">
      <table className={styles.memberTable}>{columns}<tbody/></table>
    </div>
    <DataState state="loading" title={title}/>
  </div>;
}
