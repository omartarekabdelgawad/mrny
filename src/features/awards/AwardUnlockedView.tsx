import type { CSSProperties } from 'react';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { AwardBadge } from './AwardBadge';
import styles from './Awards.module.css';
import { useAwardUnlockedViewModel } from './useAwardUnlockedViewModel';

/** Where each confetti piece ends: x, y and turn. The animation is pure CSS. */
const CONFETTI: [x: string, y: string, turn: string][] = [
  ['-143px', '-110px', '25deg'],
  ['123px', '-120px', '-30deg'],
  ['-107px', '70px', '60deg'],
  ['105px', '50px', '15deg'],
  ['-159px', '-30px', '-45deg'],
  ['151px', '-40px', '40deg'],
  ['-65px', '-150px', '10deg'],
  ['67px', '-154px', '-20deg'],
  ['-166px', '100px', '-60deg'],
  ['162px', '90px', '30deg'],
  ['-20px', '-172px', '70deg'],
  ['170px', '-130px', '-15deg'],
];

export function AwardUnlockedView() {
  const vm = useAwardUnlockedViewModel();
  if (!vm) return <Screen tabs={false}>{null}</Screen>;

  return (
    <Screen tabs={false}>
      {/* A new key restarts the animation for every award. */}
      <div key={vm.key} className={styles.unlocked}>
        <div className={styles.confetti} aria-hidden="true">
          {CONFETTI.map(([x, y, turn]) => (
            <span key={x + y} className={styles.piece} style={{ '--x': x, '--y': y, '--turn': turn } as CSSProperties} />
          ))}
        </div>
        <div className={styles.pop}>
          <AwardBadge glyph={vm.glyph} value={vm.value} earned large />
        </div>
        <span className={styles.kicker}>Award unlocked</span>
        <h1 className={styles.title}>{vm.name}</h1>
        <p className={styles.praise}>{vm.praise}</p>
        <p className={styles.message}>{vm.message}</p>
        <p className={styles.earnedOn}>{vm.earned}</p>
      </div>
      {vm.position && <p className={styles.position}>{vm.position}</p>}
      <Button variant="white" onClick={vm.next}>
        {vm.buttonLabel}
      </Button>
      <Button variant="text" onClick={() => void vm.seeAll()}>
        See all awards
      </Button>
    </Screen>
  );
}
