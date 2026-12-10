import styles from './Logo.module.css';

export function Logo({ small = false }: { small?: boolean }) {
  return (
    <img className={small ? styles.small : styles.logo} src={`${import.meta.env.BASE_URL}mrny-wordmark.svg`} alt="MRNY" />
  );
}
