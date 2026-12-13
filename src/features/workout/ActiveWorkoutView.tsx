import { Button, IconButton } from '../../components/Button';
import { Pressable } from '../../components/Pressable';
import { Screen } from '../../components/Screen';
import { ConfirmSheet, Sheet } from '../../components/Sheet';
import styles from './ActiveWorkout.module.css';
import { RestCard } from './RestCard';
import { RestScreen } from './RestScreen';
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
          <RestCard rest={vm.rest} onLess={vm.restLess} onMore={vm.restMore} onStop={vm.stopRest} onOpen={vm.openRest} />
        </div>

        <SessionEditor
          vm={vm.editor}
          extraMenuItems={[{ label: 'Discard workout', icon: 'trash', onSelect: vm.askDiscard }]}
        />
        <Button variant="text" onClick={vm.askDiscard}>
          Discard workout
        </Button>
      </div>
      {vm.restScreen && (
        <RestScreen
          rest={vm.rest}
          next={vm.next}
          onLess={vm.restLess}
          onMore={vm.restMore}
          onStop={vm.stopRest}
          onClose={vm.closeRest}
        />
      )}
      <StartGate open={vm.ready} name={vm.name} onStart={vm.start} onCancel={vm.minimise} />

      {vm.autoFinish && (
        <Sheet title="All done!" onClose={vm.keepTraining}>
          <p className={styles.autoText} aria-live="polite">
            Every set is ticked. MRNY saves the workout in <b>{vm.autoFinish.seconds}</b> s.
          </p>
          <div className={styles.track} aria-hidden="true">
            <div className={styles.fill} style={{ transform: `translateX(${(vm.autoFinish.progress - 1) * 100}%)` }} />
          </div>
          <Button variant="primary" onClick={vm.finish}>
            Finish now
          </Button>
          <Button onClick={vm.keepTraining}>Keep training</Button>
        </Sheet>
      )}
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
