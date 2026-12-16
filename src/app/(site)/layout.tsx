import type { ReactNode } from "react";
import { SiteStage } from "./_components/site-stage";
import styles from "./reading.module.css";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <main className={styles.main}>
      <SiteStage>{children}</SiteStage>
    </main>
  );
}
