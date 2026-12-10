import { Logo } from '../../components/Logo';
import styles from './HomeView.module.css';
import { useHomeViewModel } from './useHomeViewModel';

export function HomeView() {
  const { headline, detail, rows } = useHomeViewModel();

  return (
    <main className={styles.screen}>
      <h1 className={styles.title}>Workout</h1>

      <section className={styles.hero}>
        <Logo />
        <div>
          <h2 className={styles.headline}>{headline}</h2>
          <p className={styles.detail}>{detail}</p>
        </div>
      </section>

      <section className={styles.card} aria-labelledby="status-label">
        <h2 id="status-label" className={styles.label}>
          App status
        </h2>
        <ul className={styles.rows}>
          {rows.map((row) => (
            <li key={row.label} className={styles.row}>
              <span>{row.label}</span>
              <span className={styles.value}>
                {row.value}
                <span className={row.done ? styles.dotOn : styles.dot} aria-hidden="true" />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
