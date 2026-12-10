import { PRBadge } from '../../components/Card';
import { IconTile } from '../../components/Exercise';
import { NumberInput } from '../../components/Field';
import { LineIcon } from '../../components/LineIcon';
import styles from './ExerciseCard.module.css';
import type { ExerciseCardData, SessionEditorModel, SetRow } from './useSessionEditor';

export function ExerciseCard({ card, vm }: { card: ExerciseCardData; vm: SessionEditorModel }) {
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <IconTile iconId={card.iconId} size="md" />
        <div className={styles.heading}>
          <h2 className={styles.name}>{card.name}</h2>
          <span className={styles.subtitle}>{card.subtitle}</span>
        </div>
        <button
          type="button"
          className={styles.menu}
          onClick={() => vm.open({ type: 'menu', entryId: card.entryId })}
          aria-label={`More options for ${card.name}`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5" cy="12" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="19" cy="12" r="1.8" />
          </svg>
        </button>
      </header>

      {card.setupNote && (
        <p className={styles.setup}>
          <LineIcon name="pen" size={14} />
          {card.setupNote}
        </p>
      )}
      {card.note && (
        <button type="button" className={styles.note} onClick={() => vm.open({ type: 'note', entryId: card.entryId })}>
          {card.note}
        </button>
      )}

      {card.sets.length > 0 && (
        <div className={styles.columns} aria-hidden="true">
          <span>Set</span>
          <span>Previous</span>
          <span className={styles.center}>Kg</span>
          <span className={styles.center}>{card.repsLabel}</span>
        </div>
      )}
      {card.sets.map((set) => (
        <SetLine key={set.id} set={set} card={card} vm={vm} />
      ))}

      <div className={styles.actions}>
        <button type="button" className={styles.action} onClick={() => vm.removeLastSet(card)} disabled={card.sets.length === 0}>
          <LineIcon name="minus" size={18} strokeWidth={2.4} />
          Remove set
        </button>
        <button type="button" className={styles.action} onClick={() => vm.addSet(card.entryId)}>
          <LineIcon name="plus" size={18} strokeWidth={2.4} />
          Add set
        </button>
      </div>
    </article>
  );
}

function SetLine({ set, card, vm }: { set: SetRow; card: ExerciseCardData; vm: SessionEditorModel }) {
  return (
    <div className={styles.set} data-done={set.completed} data-pr={set.isPR}>
      <button
        type="button"
        className={styles.number}
        onClick={() => vm.open({ type: 'set', entryId: card.entryId, setId: set.id })}
        aria-label={`Set ${set.number} options`}
      >
        {set.number}
      </button>
      {set.isPR ? <PRBadge>NEW PR</PRBadge> : <span className={styles.previous}>{set.previous}</span>}
      <NumberInput
        className={styles.input}
        label={`Set ${set.number} weight in kg`}
        mode="decimal"
        value={set.weightKg}
        onChange={(value) => vm.setWeight(set.id, value)}
      />
      <NumberInput
        className={styles.input}
        label={`Set ${set.number} ${card.repsLabel === 'Min' ? 'minutes' : 'reps'}`}
        mode="numeric"
        value={set.reps}
        onChange={(value) => vm.setReps(set.id, value)}
        invalid={set.needsReps}
      />
      <button
        type="button"
        className={styles.check}
        onClick={() => void vm.toggleSet(set)}
        aria-pressed={set.completed}
        aria-label={`Set ${set.number} done`}
      >
        <LineIcon name="check" strokeWidth={3} />
      </button>
    </div>
  );
}
