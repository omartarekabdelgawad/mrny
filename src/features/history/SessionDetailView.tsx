import { Button } from '../../components/Button';
import { PRBadge, StatGrid, StatTile } from '../../components/Card';
import { IconTile } from '../../components/Exercise';
import { Screen, ScreenTitle, TopBar } from '../../components/Screen';
import { ConfirmSheet } from '../../components/Sheet';
import styles from './History.module.css';
import { useSessionDetailViewModel } from './useSessionDetailViewModel';

export function SessionDetailView() {
  const vm = useSessionDetailViewModel();
  if (!vm) return <Screen>{null}</Screen>;

  return (
    <Screen>
      <TopBar onBack={vm.goBack}>
        <Button variant="pill" onClick={vm.edit}>
          Edit
        </Button>
      </TopBar>
      <ScreenTitle small>{vm.name}</ScreenTitle>
      <p className={styles.subtitle}>{vm.subtitle}</p>

      <StatGrid>
        {vm.stats.map((stat) => (
          <StatTile key={stat.label} {...stat} />
        ))}
      </StatGrid>

      {vm.exercises.map((exercise) => (
        <article key={exercise.id} className={styles.exercise}>
          <div className={styles.exerciseTop}>
            <IconTile iconId={exercise.iconId} size="md" />
            <div className={styles.exerciseText}>
              <h2 className={styles.exerciseName}>{exercise.name}</h2>
              <span className={styles.exerciseMeta}>{exercise.subtitle}</span>
            </div>
            {exercise.volume && (
              <span className={styles.exerciseVolume} aria-label={`Volume ${exercise.volume}`}>
                {exercise.volume}
              </span>
            )}
          </div>
          {exercise.note && <p className={styles.note}>{exercise.note}</p>}
          <ul>
            {exercise.sets.map((set) => (
              <li key={set.id} className={styles.set}>
                <span className={styles.setNumber}>{set.number}</span>
                <span className={styles.setValue}>{set.text}</span>
                {set.isPR && <PRBadge>PR</PRBadge>}
              </li>
            ))}
          </ul>
        </article>
      ))}

      <Button icon="trash" onClick={vm.askDelete}>
        Delete workout
      </Button>
      {vm.confirming && (
        <ConfirmSheet
          title="Delete this workout?"
          message="All its sets are deleted, and your stats and PRs are calculated again. You can't undo this."
          confirmLabel="Delete workout"
          onConfirm={() => void vm.confirmDelete()}
          onClose={vm.cancelDelete}
        />
      )}
    </Screen>
  );
}
