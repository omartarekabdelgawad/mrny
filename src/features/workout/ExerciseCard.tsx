import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { PRBadge } from '../../components/Card';
import { IconTile } from '../../components/Exercise';
import { NumberInput } from '../../components/Field';
import { GripIcon } from '../../components/GripIcon';
import { LineIcon } from '../../components/LineIcon';
import { Pressable } from '../../components/Pressable';
import { GripPicker } from '../grips/GripPicker';
import styles from './ExerciseCard.module.css';
import { PlateChooser } from './PlateChooser';
import type { ExerciseCardData, PlateData, SessionEditorModel, SetRow } from './useSessionEditor';

interface CardProps {
  card: ExerciseCardData;
  vm: SessionEditorModel;
}

const SPRING = { type: 'spring', stiffness: 420, damping: 32 } as const;

/** `layout="position"` lets cards and rows glide (with transform) when something above them opens or closes. */
export function ExerciseCard({ card, vm }: CardProps) {
  if (card.folded) return <FoldedCard card={card} vm={vm} />;
  return (
    <m.article className={styles.card} layout="position" layoutDependency={vm.layoutKey} transition={SPRING}>
      <header className={styles.header}>
        <IconTile iconId={card.iconId} size="md" />
        <Heading card={card} vm={vm} />
        <Pressable
          className={styles.menu}
          onClick={() => vm.open({ type: 'menu', entryId: card.entryId })}
          aria-label={`More options for ${card.name}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="19" cy="12" r="1.8" />
          </svg>
        </Pressable>
      </header>

      {card.grip && (
        <GripPicker
          open={card.grip.open}
          options={card.grip.options}
          onChoose={(gripId) => vm.chooseGrip(card.entryId, gripId)}
          onAdd={() => vm.open({ type: 'addGrip', entryId: card.entryId })}
        />
      )}

      {card.setupNote && (
        <Pressable
          className={styles.setup}
          onClick={() => vm.open({ type: 'setup', entryId: card.entryId })}
          aria-label={`Setup note: ${card.setupNote}. Tap to change.`}
        >
          <LineIcon name="sliders" size={14} />
          {card.setupNote}
        </Pressable>
      )}
      {card.note && (
        <Pressable className={styles.note} onClick={() => vm.open({ type: 'note', entryId: card.entryId })}>
          {card.note}
        </Pressable>
      )}

      {card.increase && (
        <p className={styles.increase}>
          <LineIcon name="chart" size={16} />
          <span>
            <strong>Mohanad increase</strong> {card.increase}
          </span>
        </p>
      )}

      {card.sets.length > 0 && (
        <div className={styles.columns} aria-hidden="true">
          <span>Set</span>
          <span className={styles.center}>Kg</span>
          <span className={styles.center}>{card.isCardio ? 'Min' : 'Reps'}</span>
        </div>
      )}
      {card.sets.map((set) => (
        <SetLine key={set.id} set={set} card={card} vm={vm} />
      ))}

    </m.article>
  );
}

/** A finished exercise as one line. Tapping it opens the full card again. */
function FoldedCard({ card, vm }: CardProps) {
  return (
    <m.article className={styles.folded} layout="position" layoutDependency={vm.layoutKey} transition={SPRING}>
      <Pressable
        className={styles.foldedButton}
        onClick={() => vm.unfold(card.entryId)}
        aria-expanded={false}
        aria-label={`${card.name}, done: ${card.summary}. Show the sets`}
      >
        <span className={styles.foldedCheck}>
          <LineIcon name="check" strokeWidth={3} />
        </span>
        <span className={styles.foldedText}>
          <span className={styles.foldedName}>{card.name}</span>
          <span className={styles.foldedSummary}>{card.summary}</span>
        </span>
        <LineIcon name="down" size={18} strokeWidth={2.4} className={styles.foldedChevron} />
      </Pressable>
    </m.article>
  );
}

/** With several grips the whole heading is a button that opens the dropdown. */
function Heading({ card, vm }: CardProps) {
  const text = (
    <>
      <h2 className={styles.name}>{card.name}</h2>
      <span className={styles.subtitle}>{card.subtitle}</span>
    </>
  );
  if (!card.grip) return <div className={styles.heading}>{text}</div>;
  return (
    <Pressable className={styles.heading} aria-expanded={card.grip.open} onClick={() => vm.toggleGrips(card.entryId)}>
      {text}
      <span className={styles.grip}>
        <GripIcon id={card.grip.iconId} size={22} />
        {card.grip.name}
        <m.span className={styles.chevron} initial={false} animate={{ rotate: card.grip.open ? 180 : 0 }} transition={SPRING}>
          <LineIcon name="down" size={16} strokeWidth={2.6} />
        </m.span>
      </span>
    </Pressable>
  );
}

function SetLine({ set, card, vm }: CardProps & { set: SetRow }) {
  const select = () => vm.selectSet(card.entryId, set.id);
  return (
    // The set I'm on is framed like a window, with a light running around it.
    <div className={styles.group} data-current={set.isCurrent}>
      <m.div
        className={styles.set}
        data-done={set.completed}
        data-pr={set.isPR}
        layout="position"
        layoutDependency={vm.layoutKey}
        initial={false}
        animate={{ scale: set.completed ? [1, 1.04, 1] : 1 }}
        transition={{ duration: 0.35, layout: SPRING }}
        // A tap on the row itself, not on a field or button in it, makes it the current set.
        onClick={(event) => event.target === event.currentTarget && select()}
      >
        {/* Fills the row once when the set is ticked. `initial={false}`: not for sets that were done before. */}
        <AnimatePresence initial={false}>
          {set.completed && (
            <m.span
              className={styles.flash}
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 1, opacity: [1, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ scaleX: { duration: 0.22, ease: 'easeOut' }, opacity: { duration: 0.6 } }}
            />
          )}
        </AnimatePresence>
        <Pressable
          className={styles.number}
          onClick={() => vm.open({ type: 'set', entryId: card.entryId, setId: set.id })}
          aria-label={`Set ${set.number} options`}
        >
          {set.number}
        </Pressable>
        {/* The previous set is in the "Last:" line of the set I'm on, so the row has room for big numbers. */}
        {set.isPR && (
          <m.span
            className={styles.badge}
            initial={{ scale: 0, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 14 }}
          >
            <PRBadge>NEW PR</PRBadge>
          </m.span>
        )}
        <NumberInput
          className={styles.input}
          label={`Set ${set.number} weight in kg`}
          mode="decimal"
          value={set.weightKg}
          onChange={(value) => vm.setWeight(set.id, value)}
          onEnter={select}
          rolling
        />
        <NumberInput
          className={styles.input}
          label={`Set ${set.number} ${card.isCardio ? 'minutes' : 'reps'}`}
          mode="numeric"
          value={set.reps}
          onChange={(value) => vm.setReps(set.id, value)}
          onEnter={select}
          onLeave={() => vm.leaveReps(set, card.isCardio)}
          placeholder={card.isCardio ? undefined : '12'}
          invalid={set.needsReps}
          rolling
        />
        <Pressable
          className={styles.check}
          onClick={() => void vm.toggleSet(set, card)}
          aria-pressed={set.completed}
          aria-label={`Set ${set.number} done`}
        >
          <LineIcon name="check" size={set.isCurrent ? 30 : 20} strokeWidth={3} />
        </Pressable>
      </m.div>

      <AnimatePresence initial={false} mode="popLayout">
        {set.isCurrent && (
          <m.div
            className={styles.steppers}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={SPRING}
          >
            <p className={styles.hint}>{set.hint}</p>
            <WeightControls set={set} card={card} vm={vm} />
            <Stepper
              label={card.isCardio ? 'Minutes' : 'Reps'}
              unit={card.isCardio ? 'min' : 'reps'}
              onStep={(direction) => vm.stepReps(set, direction, card.isCardio)}
            />
            {card.plate && !card.plate.ask && (
              <Pressable className={styles.plateChange} onClick={() => vm.open({ type: 'plate', entryId: card.entryId })}>
                {card.plate.text}
                <LineIcon name="pen" size={14} />
              </Pressable>
            )}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Asks once how heavy a plate is. After that, weight goes up and down with four buttons. */
function WeightControls({ set, card, vm }: CardProps & { set: SetRow }) {
  if (!card.plate) return <Stepper label="Weight" unit="kg" onStep={(direction) => vm.stepWeight(set, direction * 2.5)} />;
  if (card.plate.ask) return <PlateQuestion plate={card.plate} card={card} vm={vm} />;
  return (
    <div className={styles.weights} role="group" aria-label="Weight">
      {card.plate.steps.map((step) => (
        <Pressable
          key={step.kg}
          className={styles.weight}
          aria-label={step.label}
          onClick={() => vm.stepWeight(set, step.kg)}
        >
          <span className={styles.weightText}>{step.text}</span>
          <span className={styles.weightDetail}>{step.detail}</span>
        </Pressable>
      ))}
    </div>
  );
}

function PlateQuestion({ plate, card, vm }: CardProps & { plate: PlateData }) {
  return (
    <div className={styles.question}>
      <p className={styles.questionText}>{plate.question}</p>
      <PlateChooser plate={plate} onChoose={(kg) => void vm.setPlate(card, kg)} />
      <Pressable className={styles.notSure} onClick={() => void vm.setPlate(card, vm.notSurePlate)}>
        Not sure, use {vm.notSurePlate} kg
      </Pressable>
    </div>
  );
}

function Stepper({ label, unit, onStep }: { label: string; unit: string; onStep: (direction: 1 | -1) => void }) {
  return (
    <div className={styles.stepper} role="group" aria-label={label}>
      <Pressable className={styles.step} onClick={() => onStep(-1)} aria-label={`${label} down`}>
        <LineIcon name="minus" size={24} strokeWidth={3} />
      </Pressable>
      <span className={styles.stepUnit}>{unit}</span>
      <Pressable className={styles.step} onClick={() => onStep(1)} aria-label={`${label} up`}>
        <LineIcon name="plus" size={24} strokeWidth={3} />
      </Pressable>
    </div>
  );
}
