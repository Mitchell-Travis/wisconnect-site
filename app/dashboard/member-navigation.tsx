import type { View } from "./sections";
import styles from "./dashboard.module.css";

export default function MemberNavigation({ view, onViewChange }: {
  view: View; onViewChange: (view: View) => void;
}) {
  return <div className={styles.memberManagementBar}>
    <nav className={styles.memberManagementTabs} aria-label="Member management">
      {([["members", "Directory"], ["applications", "Applications"], ["invitations", "Invitations"]] as const).map(([key, label]) =>
        <button key={key} type="button" aria-current={view === key ? "page" : undefined} onClick={() => onViewChange(key)}>{label}</button>
      )}
    </nav>
  </div>;
}
