import { StatGrid } from '../../components/Card';
import { LineIcon } from '../../components/LineIcon';
import { Pressable } from '../../components/Pressable';
import { Screen, ScreenTitle, SectionLabel, TopBar } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { AwardBadge } from './AwardBadge';
import styles from './Awards.module.css';
import { useAwardsViewModel } from './useAwardsViewModel';

function Progress({ text, percent }: { text: string; percent: number }) {
  return (
    <>
      <span className={styles.track}>
        <span className={styles.fill} style={{ width: `${percent}%` }} />
      </span>
      <span className={styles.progress}>{text}</span>
    </>
  );
}

export function AwardsView() {
  const vm = useAwardsViewModel();
  if (!vm) return <Screen>{null}</Screen>;

  return (
    <Screen>
      <TopBar onBack={vm.goBack}>
        <span className={styles.count}>{vm.count}</span>
      </TopBar>
      <ScreenTitle small>Awards</ScreenTitle>

      <StatGrid>
        <div className={styles.streak}>
          <span className={styles.streakLabel}>Current streak</span>
          <span className={styles.streakValue}>
            <LineIcon name="flame" size={22} className={styles.flame} />
            {vm.currentStreak}
          </span>
        </div>
        <div className={styles.streak}>
          <span className={styles.streakLabel}>Best streak</span>
          <span className={styles.streakValue}>{vm.bestStreak}</span>
        </div>
      </StatGrid>

      {vm.groups.map((group) => (
        <section key={group.label}>
          <SectionLabel>{group.label}</SectionLabel>
          <div className={styles.grid} style={{ marginTop: 'var(--sp-14)' }}>
            {group.badges.map((badge) => (
              <Pressable key={badge.id} className={styles.award} onClick={badge.open}>
                <AwardBadge glyph={badge.glyph} value={badge.value} earned={badge.earned} />
                <span className={styles.awardName} data-earned={badge.earned}>
                  {badge.name}
                </span>
                {badge.earned ? (
                  <span className={styles.date}>{badge.earnedOn}</span>
                ) : (
                  <Progress text={badge.progress} percent={badge.percent} />
                )}
              </Pressable>
            ))}
          </div>
        </section>
      ))}

      {vm.opened && (
        <Sheet title={vm.opened.name} onClose={vm.close}>
          <div className={styles.sheet}>
            <AwardBadge glyph={vm.opened.glyph} value={vm.opened.value} earned={vm.opened.earned} />
            <p>{vm.opened.howTo}</p>
            {vm.opened.earned ? (
              <span className={styles.date}>{vm.opened.earnedLong}</span>
            ) : (
              <Progress text={vm.opened.progress} percent={vm.opened.percent} />
            )}
          </div>
        </Sheet>
      )}
    </Screen>
  );
}
