import { FrequentlyAskedQuestions } from './frequently-asked-questions';
import { NextStep } from './next-step';
import styles from './home-closing.module.css';

export function HomeClosing() {
  return <div className={styles.closing} data-home-closing>
    <FrequentlyAskedQuestions/>
    <NextStep/>
  </div>;
}
