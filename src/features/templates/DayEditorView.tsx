import { Button } from '../../components/Button';
import { EmptyState, ListCard } from '../../components/Card';
import { DayIcon } from '../../components/DayIcon';
import { ExerciseRow } from '../../components/Exercise';
import { TextField } from '../../components/Field';
import { LineIcon } from '../../components/LineIcon';
import { Pressable } from '../../components/Pressable';
import { FormBar, Screen, SectionLabel } from '../../components/Screen';
import { ConfirmSheet } from '../../components/Sheet';
import { ExercisePicker } from '../exercises/ExercisePicker';
import { DayIconPicker } from './DayIconPicker';
import styles from './Days.module.css';
import { IconMaker } from './IconMaker';
import { useDayEditorViewModel } from './useDayEditorViewModel';

export function DayEditorView() {
  const vm = useDayEditorViewModel();
  if (vm.loading) return <Screen tabs={false}>{null}</Screen>;

  return (
    <Screen tabs={false}>
      <FormBar title={vm.title} onCancel={vm.cancel} onSave={() => void vm.save()} canSave={vm.canSave} />
      <TextField label="Name" value={vm.name} onChange={vm.setName} placeholder="Chest & Triceps" maxLength={40} />

      <Pressable className={styles.iconRow} onClick={vm.icon.openPicker} aria-label={`Change icon, now ${vm.icon.text}`}>
        <span className={styles.dayIcon}>
          <DayIcon icon={vm.icon.current} />
        </span>
        <span className={styles.automaticText}>
          <span className={styles.iconTitle}>Icon</span>
          <span className={styles.meta}>{vm.icon.text}</span>
        </span>
        <LineIcon name="right" size={18} strokeWidth={2.4} />
      </Pressable>

      <SectionLabel trailing={vm.exercises.length || undefined}>Exercises</SectionLabel>
      {vm.exercises.length === 0 ? (
        <EmptyState title="No exercises yet">
          <p>Add them in the order you do them.</p>
        </EmptyState>
      ) : (
        <ListCard>
          {vm.exercises.map((exercise) => (
            <ExerciseRow
              key={exercise.id}
              iconId={exercise.iconId}
              name={exercise.name}
              subtitle={exercise.subtitle}
              trailing={
                <span className={styles.controls}>
                  <Pressable
                    className={styles.control}
                    onClick={exercise.moveUp}
                    disabled={!exercise.moveUp}
                    aria-label={`Move ${exercise.name} up`}
                  >
                    <LineIcon name="up" />
                  </Pressable>
                  <Pressable
                    className={styles.control}
                    onClick={exercise.moveDown}
                    disabled={!exercise.moveDown}
                    aria-label={`Move ${exercise.name} down`}
                  >
                    <LineIcon name="down" />
                  </Pressable>
                  <Pressable className={styles.control} onClick={exercise.remove} aria-label={`Remove ${exercise.name}`}>
                    <LineIcon name="close" size={18} />
                  </Pressable>
                </span>
              }
            />
          ))}
        </ListCard>
      )}
      <Button icon="plus" onClick={vm.openPicker}>
        Add exercises
      </Button>

      {vm.dialog === 'icon' && (
        <DayIconPicker
          selected={vm.icon.chosen}
          automatic={vm.icon.automatic}
          own={vm.icon.own}
          onChoose={vm.icon.choose}
          onMake={vm.icon.openMaker}
          onClose={vm.closeDialog}
        />
      )}
      {vm.dialog === 'maker' && (
        <IconMaker start={vm.icon.start} onSave={vm.icon.choose} onClose={vm.icon.openPicker} />
      )}
      {vm.dialog === 'picker' && (
        <ExercisePicker mode="many" exclude={vm.exerciseIds} onPick={vm.addExercises} onClose={vm.closeDialog} />
      )}
      {vm.dialog === 'leave' && (
        <ConfirmSheet
          title="Leave without saving?"
          message="Your changes to this workout day will be lost."
          confirmLabel="Leave"
          cancelLabel="Keep editing"
          onConfirm={vm.leave}
          onClose={vm.closeDialog}
        />
      )}
    </Screen>
  );
}
