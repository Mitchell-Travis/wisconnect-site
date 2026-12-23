import type { ReactNode } from 'react';
import DataState from './data-state';
import styles from './catalog.module.css';

export default function TableLoading({ columns, title }: { columns: ReactNode; title: string }) {
  return <div className={styles.loading}>
    <div className={styles.scroll} aria-hidden="true">
      <table className={`${styles.table} ${styles.recordsTable}`}>{columns}<tbody/></table>
    </div>
    <DataState state="loading" title={title}/>
  </div>;
}
