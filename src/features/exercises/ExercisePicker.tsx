import { Button } from '../../components/Button';
import { EmptyState, ListCard } from '../../components/Card';
import { Chips } from '../../components/Choice';
import { ExerciseRow, HighlightedName } from '../../components/Exercise';
import { SearchField } from '../../components/Field';
import { LineIcon } from '../../components/LineIcon';
import { Sheet } from '../../components/Sheet';
import styles from './Exercises.module.css';
import { useExercisePickerViewModel, type ExercisePickerProps } from './useExercisePickerViewModel';

/** Full-screen list for adding or swapping exercises. */
export function ExercisePicker(props: ExercisePickerProps) {
  const vm = useExercisePickerViewModel(props);

  return (
    <Sheet title={vm.title} onClose={props.onClose} full>
      <SearchField label="Search exercises and machines" placeholder="Search exercises" value={vm.query} onChange={vm.setQuery} />
      <Chips label="Muscle group" options={vm.filters} selected={vm.filter} onSelect={vm.setFilter} scroll />
      {vm.rows.length > 0 && (
        <ListCard>
          {vm.rows.map((row) => (
            <ExerciseRow
              key={row.id}
              iconId={row.iconId}
              name={<HighlightedName parts={row.nameParts} />}
              subtitle={row.subtitle}
              pressed={vm.showChecks ? row.selected : undefined}
              onClick={() => vm.choose(row.id)}
              trailing={
                vm.showChecks && (
                  <span className={row.selected ? styles.checkOn : styles.check}>
                    <LineIcon name="check" size={18} strokeWidth={3} />
                  </span>
                )
              }
            />
          ))}
        </ListCard>
      )}
      {!vm.loading && vm.rows.length === 0 && (
        <EmptyState title="Nothing found">
          <p>Try another word. You can add new exercises in the Exercises tab.</p>
        </EmptyState>
      )}
      {vm.addLabel && (
        <div className={styles.footer}>
          <Button variant="white" onClick={vm.add}>
            {vm.addLabel}
          </Button>
        </div>
      )}
    </Sheet>
  );
}
