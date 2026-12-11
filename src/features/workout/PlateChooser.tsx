import { Pressable } from '../../components/Pressable';
import styles from './ExerciseCard.module.css';
import type { PlateData } from './useSessionEditor';

/** Pick how heavy one plate is. Asked once per machine, and in the sheet that changes the answer. */
export function PlateChooser({ plate, onChoose }: { plate: PlateData; onChoose: (kg: number) => void }) {
  return (
    <div className={styles.plates} role="group" aria-label={plate.question}>
      {plate.choices.map((choice) => (
        <Pressable
          key={choice.kg}
          className={styles.plate}
          aria-pressed={choice.selected}
          aria-label={`${choice.text} kg`}
          onClick={() => onChoose(choice.kg)}
        >
          {choice.text}
        </Pressable>
      ))}
    </div>
  );
}
