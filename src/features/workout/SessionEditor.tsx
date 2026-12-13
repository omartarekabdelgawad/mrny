import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/Card';
import { TextField } from '../../components/Field';
import { LineIcon } from '../../components/LineIcon';
import { Pressable } from '../../components/Pressable';
import { ConfirmSheet, MenuSheet, Sheet, type MenuItem } from '../../components/Sheet';
import { ExercisePicker } from '../exercises/ExercisePicker';
import { AddGripSheet } from '../grips/AddGripSheet';
import { ExerciseCard } from './ExerciseCard';
import { PlateChooser } from './PlateChooser';
import styles from './SessionEditor.module.css';
import type { SessionEditorModel } from './useSessionEditor';

const smooth = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

/** The exercise cards with their menus. Used by the live workout and by "edit a past workout". */
export function SessionEditor({ vm, extraMenuItems = [] }: { vm: SessionEditorModel; extraMenuItems?: MenuItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [slide, setSlide] = useState(0);
  const currentIndex = vm.cards.findIndex((card) => card.entryId === vm.currentEntryId);
  const shown = Math.min(slide, Math.max(0, vm.cards.length - 1));

  const goTo = (index: number, behavior = smooth()) => {
    const element = track.current;
    const page = element?.children[index];
    if (element && page instanceof HTMLElement) element.scrollTo({ left: page.offsetLeft - element.offsetLeft, behavior });
  };

  // The screen follows the set I'm on: when an exercise is done, the next one comes into view.
  useEffect(() => {
    if (!vm.isLive || currentIndex < 0) return;
    if (vm.focus) {
      goTo(currentIndex);
      return;
    }
    // After the cards have glided to their new places.
    const timer = setTimeout(
      () => document.querySelector('[data-current="true"]')?.scrollIntoView({ block: 'nearest', behavior: smooth() }),
      400,
    );
    return () => clearTimeout(timer);
    // Only when the exercise changes, not on every new set.
  }, [vm.currentEntryId, vm.focus]);

  // After a swipe to another exercise, its first open set becomes the current one.
  const settled = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onScroll = () => {
    clearTimeout(settled.current);
    settled.current = setTimeout(() => {
      const element = track.current;
      if (!element) return;
      const pages = [...element.children] as HTMLElement[];
      const index = pages.reduce(
        (best, page, at) =>
          Math.abs(page.offsetLeft - element.offsetLeft - element.scrollLeft) <
          Math.abs((pages[best]?.offsetLeft ?? 0) - element.offsetLeft - element.scrollLeft)
            ? at
            : best,
        0,
      );
      setSlide(index);
      const card = vm.cards[index];
      const open = card?.sets.find((set) => !set.completed);
      if (card && open && index !== currentIndex) vm.selectSet(card.entryId, open.id);
    }, 140);
  };

  const done = vm.cards.filter((card) => card.finished).length;
  return (
    <>
      {vm.isLive && vm.cards.length > 1 && (
        <div className={styles.toolbar}>
          {vm.focus && (
            <Pressable className={styles.arrow} onClick={() => goTo(shown - 1)} disabled={shown === 0} aria-label="Previous exercise">
              <LineIcon name="left" strokeWidth={2.4} />
            </Pressable>
          )}
          <span className={styles.count} aria-live="polite">
            {vm.focus ? `Exercise ${shown + 1} of ${vm.cards.length}` : `${done} of ${vm.cards.length} exercises done`}
          </span>
          {vm.focus && (
            <Pressable
              className={styles.arrow}
              onClick={() => goTo(shown + 1)}
              disabled={shown === vm.cards.length - 1}
              aria-label="Next exercise"
            >
              <LineIcon name="right" strokeWidth={2.4} />
            </Pressable>
          )}
          <Pressable className={styles.mode} onClick={vm.toggleFocus} aria-pressed={vm.focus} aria-label="One exercise at a time">
            <LineIcon name={vm.focus ? 'rows' : 'focus'} />
          </Pressable>
        </div>
      )}
      {vm.cards.length === 0 && (
        <EmptyState title="No exercises yet">
          <p>Add the first one to start logging sets.</p>
        </EmptyState>
      )}
      {vm.focus ? (
        // One exercise per page. The browser stops at each one, like the tour.
        <div ref={track} className={styles.track} onScroll={onScroll}>
          {vm.cards.map((card) => (
            <div key={card.entryId} className={styles.page}>
              <ExerciseCard card={card} vm={vm} />
            </div>
          ))}
        </div>
      ) : (
        vm.cards.map((card) => <ExerciseCard key={card.entryId} card={card} vm={vm} />)
      )}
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
            { label: card.note ? 'Edit note for today' : 'Add note for today', icon: 'pen', onSelect: () => vm.open({ type: 'note', entryId }) },
            {
              label: card.setupNote ? 'Edit setup note' : 'Add setup note',
              icon: 'sliders',
              onSelect: () => vm.open({ type: 'setup', entryId }),
            },
            ...(card.canAddGrip
              ? [{ label: 'Add a grip', icon: 'plus' as const, onSelect: () => vm.open({ type: 'addGrip', entryId }) }]
              : []),
            {
              label: 'Add a set',
              icon: 'plus',
              onSelect: () => {
                close();
                vm.addSet(entryId);
              },
            },
            ...(card.sets.length > 0
              ? [
                  {
                    label: 'Remove last set',
                    icon: 'minus' as const,
                    onSelect: () => {
                      close();
                      vm.removeLastSet(card);
                    },
                  },
                ]
              : []),
            ...(card.finished && vm.isLive && !vm.focus && !card.folded
              ? [
                  {
                    label: 'Fold into one line',
                    icon: 'up' as const,
                    onSelect: () => {
                      close();
                      vm.fold(entryId);
                    },
                  },
                ]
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
      return (
        <NoteSheet
          name={card.name}
          note={card.note}
          label="Note for this workout"
          placeholder="Left shoulder felt tight"
          onSave={(note) => vm.saveNote(entryId, note)}
          onClose={close}
        />
      );
    case 'setup':
      return (
        <NoteSheet
          name={card.name}
          note={card.setupNote ?? ''}
          label="Setup note, shown every time"
          placeholder="Seat 4 · back pad 2"
          onSave={(note) => vm.saveSetupNote(card.exerciseId, note)}
          onClose={close}
        />
      );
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

interface NoteSheetProps {
  name: string;
  note: string;
  label: string;
  placeholder: string;
  onSave: (note: string) => void;
  onClose: () => void;
}

function NoteSheet(props: NoteSheetProps) {
  const [text, setText] = useState(props.note);
  return (
    <Sheet title={props.name} onClose={props.onClose}>
      <TextField label={props.label} value={text} onChange={setText} placeholder={props.placeholder} maxLength={200} autoFocus />
      <Button variant="primary" onClick={() => props.onSave(text)}>
        Save note
      </Button>
    </Sheet>
  );
}
