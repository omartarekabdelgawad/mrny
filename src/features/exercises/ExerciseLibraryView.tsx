import { Button, IconButton } from '../../components/Button';
import { EmptyState, ListCard } from '../../components/Card';
import { Chips } from '../../components/Choice';
import { ExerciseRow, HighlightedName } from '../../components/Exercise';
import { SearchField } from '../../components/Field';
import { LineIcon } from '../../components/LineIcon';
import { Screen, ScreenTitle, SectionLabel } from '../../components/Screen';
import type { ExerciseListItem } from './exerciseList';
import styles from './Exercises.module.css';
import { useExerciseLibraryViewModel } from './useExerciseLibraryViewModel';

export function ExerciseLibraryView() {
  const vm = useExerciseLibraryViewModel();

  const renderRow = (row: ExerciseListItem) => (
    <ExerciseRow
      key={row.id}
      iconId={row.iconId}
      name={<HighlightedName parts={row.nameParts} />}
      subtitle={row.subtitle}
      trailing={<LineIcon name="right" size={18} strokeWidth={2.4} className={styles.chevron} />}
      onClick={() => vm.open(row.id)}
    />
  );

  return (
    <Screen>
      <ScreenTitle action={<IconButton icon="plus" variant="accent" label="New exercise" onClick={vm.create} />}>
        Exercises
      </ScreenTitle>
      <SearchField label="Search exercises and machines" placeholder="Search exercises" value={vm.query} onChange={vm.setQuery} />
      <Chips label="Muscle group" options={vm.filters} selected={vm.filter} onSelect={vm.setFilter} scroll />
      {!vm.loading && <SectionLabel trailing={vm.order}>{vm.count}</SectionLabel>}

      {vm.rows.length > 0 && <ListCard>{vm.rows.map(renderRow)}</ListCard>}
      {!vm.loading && vm.rows.length === 0 && (
        <EmptyState title="Nothing found">
          <p>Try another word, or add it as a new exercise.</p>
          <Button variant="primary" onClick={vm.create}>
            New exercise
          </Button>
        </EmptyState>
      )}

      {vm.archivedLabel && (
        <Button variant="text" onClick={vm.toggleArchived}>
          {vm.archivedLabel}
        </Button>
      )}
      {vm.archivedRows.length > 0 && <ListCard>{vm.archivedRows.map(renderRow)}</ListCard>}
    </Screen>
  );
}
