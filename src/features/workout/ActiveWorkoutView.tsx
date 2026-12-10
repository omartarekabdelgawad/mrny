import { Button, IconButton } from '../../components/Button';
import { Pressable } from '../../components/Pressable';
import { Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/Sheet';
import styles from './ActiveWorkout.module.css';
import { RestCard } from './RestCard';
import { SessionEditor } from './SessionEditor';
import { StartGate } from './StartGate';
import { useActiveWorkoutViewModel } from './useActiveWorkoutViewModel';

export function ActiveWorkoutView() {
  const vm = useActiveWorkoutViewModel();
  if (vm.loading) return <Screen tabs={false}>{null}</Screen>;

  return (
    <Screen tabs={false}>
      {/* `inert`: nothing behind the dim can be tapped before the start. */}
      <div className={styles.workout} inert={vm.ready}>
        <div className={styles.sticky}>
          <header className={styles.header}>
            <IconButton icon="down" label="Minimise workout" onClick={vm.minimise} />
            <div className={styles.center}>
              <h1 className={styles.name}>{vm.name}</h1>
              <span className={styles.clock} role="timer">
                {vm.clock}
              </span>
            </div>
            <Pressable className={styles.finish} onClick={vm.askFinish}>
              Finish
            </Pressable>
          </header>
          <RestCard rest={vm.rest} onLess={vm.restLess} onMore={vm.restMore} onStop={vm.stopRest} />
        </div>

        <SessionEditor
          vm={vm.editor}
          extraMenuItems={[{ label: 'Discard workout', icon: 'trash', onSelect: vm.askDiscard }]}
        />
        <Button variant="text" onClick={vm.askDiscard}>
          Discard workout
        </Button>
      </div>
      <StartGate open={vm.ready} name={vm.name} onStart={vm.start} onCancel={vm.minimise} />

      {vm.dialog === 'unticked' && (
        <ConfirmSheet
          title="Finish workout?"
          message={vm.untickedText}
          confirmLabel="Finish"
          cancelLabel="Keep training"
          onConfirm={vm.finish}
          onClose={vm.closeDialog}
        />
      )}
      {vm.dialog === 'finish' && (
        <ConfirmSheet
          key="finish"
          title="Finish workout?"
          message={vm.tickedText}
          confirmLabel="Finish"
          cancelLabel="Keep training"
          onConfirm={vm.finish}
          onClose={vm.closeDialog}
        />
      )}
      {vm.dialog === 'nothing' && (
        <ConfirmSheet
          key="nothing"
          title="No sets ticked"
          message="Tick at least one set to save this workout, or discard it."
          confirmLabel="Keep training"
          cancelLabel="Discard workout"
          onConfirm={vm.closeDialog}
          onCancel={vm.askDiscard}
          onClose={vm.closeDialog}
        />
      )}
      {vm.dialog === 'discard' && (
        <ConfirmSheet
          key="discard"
          title="Discard workout?"
          message="Every set of this workout is deleted. You can't undo this."
          confirmLabel="Discard"
          cancelLabel="Keep training"
          onConfirm={() => void vm.discard()}
          onClose={vm.closeDialog}
        />
      )}
    </Screen>
  );
}
