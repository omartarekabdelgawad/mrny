import { TextField } from '../../components/Field';
import { LineIcon } from '../../components/LineIcon';
import { Pressable } from '../../components/Pressable';
import { SectionLabel } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import styles from './History.module.css';
import { useLogPastViewModel } from './useLogPastViewModel';

/** For a workout you did without opening MRNY: choose when, then which day. */
export function LogPastSheet({ day, onClose }: { day: string; onClose: () => void }) {
  const vm = useLogPastViewModel(day);

  return (
    <Sheet title="Log past workout" onClose={onClose}>
      <TextField label="When did you start?" type="datetime-local" value={vm.startedAt} onChange={vm.setStartedAt} max={vm.latestStart} />
      {!vm.valid && <p className={styles.hint}>Choose a date and time that isn't in the future.</p>}
      <SectionLabel>What did you do?</SectionLabel>
      <div className={styles.choices}>
        {vm.days.map((item) => (
          <Pressable key={item.id} className={styles.choice} onClick={item.choose} disabled={!vm.valid}>
            <span className={styles.sessionText}>
              <span className={styles.sessionName}>{item.name}</span>
              <span className={styles.sessionMeta}>{item.detail}</span>
            </span>
            <LineIcon name="right" size={18} strokeWidth={2.4} className={styles.chevron} />
          </Pressable>
        ))}
        <Pressable className={styles.choice} onClick={vm.chooseEmpty} disabled={!vm.valid}>
          <span className={styles.sessionText}>
            <span className={styles.sessionName}>Something else</span>
            <span className={styles.sessionMeta}>Start empty and add exercises</span>
          </span>
          <LineIcon name="right" size={18} strokeWidth={2.4} className={styles.chevron} />
        </Pressable>
      </div>
    </Sheet>
  );
}
