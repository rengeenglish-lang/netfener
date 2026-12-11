import { statTiles, type HomeStatsInput } from "@/lib/home-stats";
import styles from "./MaterialsHome.module.css";
import { t, type Locale } from "@/lib/i18n";

/** Counts are real (database + vocabulary content), rounded down. No user, rating or university claims. */
export function HomeStats({ stats, locale = "tr" }: { stats: HomeStatsInput; locale?: Locale }) {
  const tiles = statTiles(stats, locale);
  if (tiles.length < 2) return null;
  return (
    <ul className={styles.stats} aria-label={t(locale, "Netfener rakamlarla", "Netfener in numbers")}>
      {tiles.map((t) => (
        <li key={t.label} className={styles.statTile}>
          <span className={styles.statValue}>{t.value}</span>
          <span className={styles.statLabel}>{t.label}</span>
        </li>
      ))}
    </ul>
  );
}
