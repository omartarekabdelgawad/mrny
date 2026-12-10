import styles from './Logo.module.css';

export function Logo() {
  return <img className={styles.logo} src={`${import.meta.env.BASE_URL}mrny-wordmark.svg`} alt="MRNY" />;
}
