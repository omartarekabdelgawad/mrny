import type { CSSProperties } from 'react';
import type { TabId } from '../app/useAppViewModel';
import { LineIcon, type LineIconName } from './LineIcon';
import { PressableLink } from './Pressable';
import styles from './TabBar.module.css';

const TABS: { id: TabId; label: string; icon: LineIconName; to: string }[] = [
  { id: 'workout', label: 'Workout', icon: 'dumbbell', to: '/' },
  { id: 'history', label: 'History', icon: 'calendar', to: '/history' },
  { id: 'progress', label: 'Progress', icon: 'chart', to: '/progress' },
  { id: 'exercises', label: 'Exercises', icon: 'list', to: '/exercises' },
];

export function TabBar({ active }: { active: TabId }) {
  return (
    <nav className={styles.bar} aria-label="Tabs">
      <span
        className={styles.highlight}
        style={{ '--tab': TABS.findIndex((tab) => tab.id === active) } as CSSProperties}
        aria-hidden="true"
      />
      {TABS.map((tab) => (
        <PressableLink
          key={tab.id}
          to={tab.to}
          className={tab.id === active ? styles.active : styles.tab}
          aria-current={tab.id === active ? 'page' : undefined}
        >
          <LineIcon name={tab.icon} size={22} />
          {tab.label}
        </PressableLink>
      ))}
    </nav>
  );
}
