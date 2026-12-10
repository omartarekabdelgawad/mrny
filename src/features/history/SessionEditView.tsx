import { NumberField, TextField } from '../../components/Field';
import { FormBar, Screen } from '../../components/Screen';
import { ConfirmSheet } from '../../components/Sheet';
import { SessionEditor } from '../workout/SessionEditor';
import styles from './History.module.css';
import { useSessionEditViewModel } from './useSessionEditViewModel';

export function SessionEditView() {
  const vm = useSessionEditViewModel();
  if (vm.loading) return <Screen tabs={false}>{null}</Screen>;

  return (
    <Screen tabs={false}>
      <FormBar title={vm.title} onCancel={vm.askDiscard} onSave={() => void vm.done()} canSave={vm.canSave} saveLabel="Done" />
      <TextField label="Name" value={vm.name} onChange={vm.setName} maxLength={40} />
      <div className={styles.info}>
        <TextField label="Started" type="datetime-local" value={vm.startedAt} onChange={vm.setStartedAt} max={vm.latestStart} />
        <NumberField label="Minutes" mode="numeric" value={vm.minutes} onChange={vm.setMinutes} />
      </div>
      {vm.hint && <p className={styles.hint}>{vm.hint}</p>}
      <SessionEditor vm={vm.editor} />
      {vm.discarding && (
        <ConfirmSheet
          title="Discard this workout?"
          message="It won't be added to your history."
          confirmLabel="Discard"
          cancelLabel="Keep editing"
          onConfirm={() => void vm.discard()}
          onClose={vm.keep}
        />
      )}
    </Screen>
  );
}
