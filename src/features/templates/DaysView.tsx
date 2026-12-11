import { Button, IconButton } from '../../components/Button';
import { EmptyState, ListCard } from '../../components/Card';
import { DayIcon } from '../../components/DayIcon';
import { Pressable } from '../../components/Pressable';
import { Screen, ScreenTitle, TopBar } from '../../components/Screen';
import { ConfirmSheet } from '../../components/Sheet';
import styles from './Days.module.css';
import { useDaysViewModel } from './useDaysViewModel';

export function DaysView() {
  const vm = useDaysViewModel();

  return (
    <Screen>
      <TopBar onBack={vm.goBack} />
      <ScreenTitle small action={<IconButton icon="plus" variant="accent" label="New workout day" onClick={vm.create} />}>
        Workout days
      </ScreenTitle>

      {vm.days?.length === 0 && (
        <EmptyState title="Create your first workout day">
          <p>Give it a name and pick the exercises you do together.</p>
          <Button variant="primary" onClick={vm.create}>
            New workout day
          </Button>
        </EmptyState>
      )}

      {Boolean(vm.days?.length) && (
        <ListCard>
          {vm.days?.map((day) => (
            <div key={day.id} className={styles.day}>
              <Pressable className={styles.open} onClick={() => vm.edit(day.id)} aria-label={`Edit ${day.name}`}>
                <span className={styles.dayIcon}>
                  <DayIcon icon={day.icon} />
                </span>
                <span className={styles.dayText}>
                  <span className={styles.name}>{day.name}</span>
                  <span className={styles.meta}>{day.meta}</span>
                </span>
              </Pressable>
              <IconButton icon="trash" variant="plain" label={`Delete ${day.name}`} onClick={() => vm.askDelete(day.id)} />
            </div>
          ))}
        </ListCard>
      )}

      {vm.deleting && (
        <ConfirmSheet
          title={`Delete ${vm.deleting.name}?`}
          message="The workout day is removed. Workouts you already did with it stay in your history."
          confirmLabel="Delete day"
          onConfirm={() => void vm.confirmDelete()}
          onClose={vm.cancelDelete}
        />
      )}
    </Screen>
  );
}
