import { DayIcon } from '../../components/DayIcon';
import { PRBadge } from '../../components/Card';
import { IconTile } from '../../components/Exercise';
import { LineIcon, type LineIconName } from '../../components/LineIcon';
import { Logo } from '../../components/Logo';
import type { DayIconId } from '../../models/dayIcons';
import { AwardBadge } from '../awards/AwardBadge';
import styles from './Tour.module.css';
import type { TourPageId } from './useTourViewModel';

const DAYS: { icon: DayIconId; name: string; meta: string }[] = [
  { icon: 'chest-triceps', name: 'Chest & Triceps', meta: '5 exercises' },
  { icon: 'back-biceps', name: 'Back & Biceps', meta: '6 exercises' },
  { icon: 'legs', name: 'Legs', meta: '4 exercises' },
];

const SETS = [
  { kg: '60', reps: '10', done: true },
  { kg: '60', reps: '10', done: true },
  { kg: '62.5', reps: '8', done: false },
];

const TABS: { icon: LineIconName; name: string; text: string }[] = [
  { icon: 'dumbbell', name: 'Workout', text: 'Your days and this week' },
  { icon: 'calendar', name: 'History', text: 'Everything you logged' },
  { icon: 'chart', name: 'Progress', text: 'Charts and records' },
  { icon: 'list', name: 'Exercises', text: 'The full list, or add your own' },
];

const INSTALL_STEPS: { icon: LineIconName; name: string; text: string }[] = [
  { icon: 'upload', name: 'iPhone: open in Safari', text: 'Tap Share, then Add to Home Screen' },
  { icon: 'download', name: 'Android: open in Chrome', text: 'Tap the menu, then Add to Home screen' },
];

/** Small copies of the real screens, with example numbers. */
export function TourPicture({ page }: { page: TourPageId }) {
  switch (page) {
    case 'welcome':
      return <Logo />;
    case 'days':
      return DAYS.map((day) => (
        <div key={day.name} className={styles.row}>
          <span className={styles.icon}>
            <DayIcon icon={day.icon} />
          </span>
          <RowText name={day.name} text={day.meta} />
        </div>
      ));
    case 'sets':
      return (
        <div className={styles.card}>
          <div className={styles.exercise}>
            <IconTile iconId="bench-press" />
            <RowText name="Bench Press" text="Last time: 60 kg × 10" />
          </div>
          {SETS.map((set, index) => (
            <div key={index} className={styles.set} data-done={set.done}>
              <span className={styles.number}>{index + 1}</span>
              <span className={styles.field}>{set.kg} kg</span>
              <span className={styles.field}>{set.reps} reps</span>
              <span className={styles.check}>
                <LineIcon name="check" size={18} strokeWidth={3} />
              </span>
            </div>
          ))}
          <div className={styles.rest}>
            <LineIcon name="timer" size={18} /> Rest 1:30
          </div>
        </div>
      );
    case 'progress':
      return (
        <div className={styles.card}>
          <div className={styles.exercise}>
            <RowText name="Bench Press" text="Best weight" />
            <PRBadge>NEW PR</PRBadge>
          </div>
          <svg className={styles.chart} viewBox="0 0 280 130">
            <path className={styles.area} d="M6 112 50 100 94 104 138 78 182 70 226 44 270 18V130H6Z" />
            <path className={styles.line} d="M6 112 50 100 94 104 138 78 182 70 226 44 270 18" />
            <circle className={styles.point} cx="270" cy="18" r="6" />
          </svg>
        </div>
      );
    case 'awards':
      return (
        <div className={styles.awards}>
          <AwardBadge glyph="dumbbell" value="1" earned />
          <AwardBadge glyph="flame" value="4" earned large />
          <AwardBadge glyph="trophy" value="10" earned={false} />
        </div>
      );
    case 'tabs':
      return TABS.map((tab) => <IconRow key={tab.name} {...tab} />);
    case 'install':
      return INSTALL_STEPS.map((step) => <IconRow key={step.name} {...step} />);
    case 'data':
      return (
        <span className={styles.big}>
          <LineIcon name="upload" size={72} strokeWidth={1.6} />
        </span>
      );
  }
}

function IconRow({ icon, name, text }: { icon: LineIconName; name: string; text: string }) {
  return (
    <div className={styles.row}>
      <span className={styles.icon}>
        <LineIcon name={icon} size={24} />
      </span>
      <RowText name={name} text={text} />
    </div>
  );
}

function RowText({ name, text }: { name: string; text: string }) {
  return (
    <span className={styles.rowText}>
      <span className={styles.name}>{name}</span>
      <span className={styles.meta}>{text}</span>
    </span>
  );
}
