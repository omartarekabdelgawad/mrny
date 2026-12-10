import { Button } from '../../components/Button';
import { Card, EmptyState, ListCard, PRBadge, StatGrid, StatTile } from '../../components/Card';
import { SegmentedControl } from '../../components/Choice';
import { IconTile } from '../../components/Exercise';
import { LineIcon } from '../../components/LineIcon';
import { Screen, SectionTitle, TopBar } from '../../components/Screen';
import { TrendChart } from '../../components/TrendChart';
import styles from './Progress.module.css';
import { useExerciseProgressViewModel } from './useExerciseProgressViewModel';

export function ExerciseProgressView() {
  const vm = useExerciseProgressViewModel();
  if (!vm) return <Screen>{null}</Screen>;

  return (
    <Screen>
      <TopBar onBack={vm.goBack}>
        <Button variant="pill" onClick={vm.edit}>
          Edit
        </Button>
      </TopBar>
      <header className={styles.identity}>
        <IconTile iconId={vm.iconId} size="xl" />
        <div>
          <h1 className={styles.name}>{vm.name}</h1>
          <p className={styles.subtitle}>{vm.subtitle}</p>
        </div>
      </header>

      <SegmentedControl label="Time range" options={vm.ranges} selected={vm.range} onSelect={vm.setRange} />

      {vm.isEmpty && (
        <EmptyState title="Nothing logged">
          <p>{vm.emptyText}</p>
        </EmptyState>
      )}

      {vm.heaviest && (
        <Card aria-label="Heaviest weight">
          <div>
            <h2 className={styles.label}>Heaviest weight</h2>
            <p className={styles.heaviest}>
              {vm.heaviest}
              <span className={styles.heaviestUnit}>KG</span>
            </p>
            <p>{vm.change}</p>
          </div>
          {vm.chart && <TrendChart {...vm.chart} height={170} />}
        </Card>
      )}

      {!vm.isEmpty && (
        <StatGrid>
          {vm.stats.map((stat) => (
            <StatTile key={stat.label} {...stat} />
          ))}
        </StatGrid>
      )}

      {vm.setupNote && (
        <Card tone="tint">
          <p className={styles.setup}>
            <LineIcon name="pen" size={18} />
            {vm.setupNote}
          </p>
        </Card>
      )}

      {vm.sessions.length > 0 && (
        <>
          <SectionTitle>History</SectionTitle>
          <ListCard>
            {vm.sessions.map((session) => (
              <button key={session.id} type="button" className={styles.session} onClick={() => vm.openSession(session.id)}>
                <span className={styles.sessionTop}>
                  {session.date}
                  {session.hasPR && <PRBadge>PR</PRBadge>}
                </span>
                <span className={styles.sessionSets}>{session.sets}</span>
              </button>
            ))}
          </ListCard>
        </>
      )}
    </Screen>
  );
}
