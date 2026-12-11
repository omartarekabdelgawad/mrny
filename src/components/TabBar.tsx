import type { CSSProperties, Ref } from 'react';
import { TABS, type TabId } from '../app/tabs';
import { LineIcon, type LineIconName } from './LineIcon';
import { PressableLink } from './Pressable';
import styles from './TabBar.module.css';

const LOOKS: Record<TabId, { label: string; icon: LineIconName }> = {
  workout: { label: 'Workout', icon: 'dumbbell' },
  history: { label: 'History', icon: 'calendar' },
  progress: { label: 'Progress', icon: 'chart' },
  exercises: { label: 'Exercises', icon: 'list' },
};

/** `ref` lets a swipe move the highlight along with the finger. */
export function TabBar({ active, ref }: { active: TabId; ref?: Ref<HTMLElement> }) {
  return (
    <nav ref={ref} className={styles.bar} aria-label="Tabs">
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
          <LineIcon name={LOOKS[tab.id].icon} size={22} />
          {LOOKS[tab.id].label}
        </PressableLink>
      ))}
    </nav>
  );
}
