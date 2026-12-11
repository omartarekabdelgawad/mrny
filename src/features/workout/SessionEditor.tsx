import { useState } from 'react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/Card';
import { TextField } from '../../components/Field';
import { ConfirmSheet, MenuSheet, Sheet, type MenuItem } from '../../components/Sheet';
import { ExercisePicker } from '../exercises/ExercisePicker';
import { AddGripSheet } from '../grips/AddGripSheet';
import { ExerciseCard } from './ExerciseCard';
import { PlateChooser } from './PlateChooser';
import type { SessionEditorModel } from './useSessionEditor';

/** The exercise cards with their menus. Used by the live workout and by "edit a past workout". */
export function SessionEditor({ vm, extraMenuItems = [] }: { vm: SessionEditorModel; extraMenuItems?: MenuItem[] }) {
  return (
    <>
      {vm.cards.length === 0 && (
        <EmptyState title="No exercises yet">
          <p>Add the first one to start logging sets.</p>
        </EmptyState>
      )}
      {vm.cards.map((card) => (
        <ExerciseCard key={card.entryId} card={card} vm={vm} />
      ))}
      <Button icon="plus" variant="tint" onClick={() => vm.open({ type: 'add' })}>
        Add exercise
      </Button>
      <EditorDialogs vm={vm} extraMenuItems={extraMenuItems} />
    </>
  );
}

function EditorDialogs({ vm, extraMenuItems }: { vm: SessionEditorModel; extraMenuItems: MenuItem[] }) {
  const { dialog, dialogCard: card, close } = vm;
  if (!dialog) return null;
  if (dialog.type === 'add') {
    return <ExercisePicker mode="many" exclude={vm.exerciseIds} onPick={vm.addExercises} onClose={close} />;
  }
  if (dialog.type === 'notSaved') {
    return (
      <Sheet title="Not saved" onClose={close}>
        <p>Your iPhone couldn't save that change, so it was undone. Check that there is free storage, then try again.</p>
        <Button variant="primary" onClick={close}>
          OK
        </Button>
      </Sheet>
    );
  }
  if (!card) return null;
  const { entryId } = dialog;

  switch (dialog.type) {
    case 'menu':
      return (
        <MenuSheet
          key="menu"
          title={card.name}
          onClose={close}
          items={[
            { label: card.note ? 'Edit note' : 'Add note', icon: 'pen', onSelect: () => vm.open({ type: 'note', entryId }) },
            ...(card.canAddGrip
              ? [{ label: 'Add a grip', icon: 'plus' as const, onSelect: () => vm.open({ type: 'addGrip', entryId }) }]
              : []),
            { label: 'Swap exercise', icon: 'swap', onSelect: () => vm.open({ type: 'swap', entryId }) },
            { label: 'Remove exercise', icon: 'close', onSelect: () => vm.removeExercise(entryId) },
            ...extraMenuItems,
          ]}
        />
      );
    case 'addGrip':
      return (
        <AddGripSheet exerciseId={card.exerciseId} onAdded={(gripId) => vm.gripAdded(entryId, gripId)} onClose={close} />
      );
    case 'plate':
      return card.plate ? (
        <Sheet title={card.plate.title} onClose={close}>
          <p>{card.plate.question}</p>
          <PlateChooser plate={card.plate} onChoose={(kg) => void vm.setPlate(card, kg)} />
        </Sheet>
      ) : null;
    case 'note':
      return <NoteSheet name={card.name} note={card.note} onSave={(note) => vm.saveNote(entryId, note)} onClose={close} />;
    case 'swap':
      return (
        <ExercisePicker
          mode="one"
          exclude={vm.exerciseIds}
          onPick={([id]) => id && vm.swapExercise(entryId, id)}
          onClose={close}
        />
      );
    case 'confirmSwap':
      return (
        <ConfirmSheet
          key="confirmSwap"
          title={`Swap ${card.name}?`}
          message={`This deletes ${vm.loggedSetsText} of ${card.name} from this workout.`}
          confirmLabel="Swap"
          onConfirm={() => vm.swapExercise(entryId, dialog.exerciseId, true)}
          onClose={close}
        />
      );
    case 'remove':
      return (
        <ConfirmSheet
          key="remove"
          title={`Remove ${card.name}?`}
          message={`This deletes ${vm.loggedSetsText} of ${card.name} from this workout.`}
          confirmLabel="Remove"
          onConfirm={() => vm.removeExercise(entryId, true)}
          onClose={close}
        />
      );
    case 'set':
      return (
        <MenuSheet
          key="set"
          title={`Set ${card.sets.find((set) => set.id === dialog.setId)?.number ?? ''}`}
          onClose={close}
          items={[{ label: 'Remove set', icon: 'trash', onSelect: () => vm.removeSet(dialog.setId) }]}
        />
      );
  }
}

function NoteSheet(props: { name: string; note: string; onSave: (note: string) => void; onClose: () => void }) {
  const [text, setText] = useState(props.note);
  return (
    <Sheet title={props.name} onClose={props.onClose}>
      <TextField label="Note for this workout" value={text} onChange={setText} placeholder="Left shoulder felt tight" maxLength={200} autoFocus />
      <Button variant="primary" onClick={() => props.onSave(text)}>
        Save note
      </Button>
    </Sheet>
  );
}
