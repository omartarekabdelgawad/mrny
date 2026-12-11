import { Body, DayIcon } from '../../components/DayIcon';
import { Button } from '../../components/Button';
import { SegmentedControl } from '../../components/Choice';
import { Pressable } from '../../components/Pressable';
import { Sheet } from '../../components/Sheet';
import styles from './IconMaker.module.css';
import { useIconMakerViewModel, type IconMakerProps } from './useIconMakerViewModel';

/** The whole body, full screen, with a switch next to each muscle. Tapping the muscle itself works too. */
export function IconMaker(props: IconMakerProps) {
  const vm = useIconMakerViewModel(props);

  return (
    <Sheet title="Make your own" onClose={props.onClose} full>
      <p className={styles.hint}>Switch on the muscles of this day. The icon shows the side you see here.</p>
      <SegmentedControl label="Side of the body" options={vm.sides} selected={vm.side} onSelect={vm.turn} />

      <div className={styles.stage}>
        <svg className={styles.figure} viewBox={vm.viewBox} aria-hidden="true">
          <Body view={vm.view} muscles={vm.muscles} onToggle={vm.toggle} />
          {vm.labels.map((label) => (
            <g key={label.muscle} className={styles.line} data-on={label.on}>
              <path d={label.line} />
              <circle cx={label.x} cy={label.y} r="0.8" />
            </g>
          ))}
        </svg>
        {vm.labels.map((label) => (
          <Pressable
            key={label.muscle}
            className={styles.label}
            style={{ top: label.top, [label.side]: 0 }}
            aria-pressed={label.on}
            onClick={() => vm.toggle(label.muscle)}
          >
            {label.name}
          </Pressable>
        ))}
      </div>

      <div className={styles.footer}>
        <span className={styles.preview} aria-hidden="true">
          {vm.canSave && <DayIcon icon={vm.icon} size={52} />}
        </span>
        <Button variant="primary" onClick={vm.save} disabled={!vm.canSave}>
          Add this icon
        </Button>
      </div>
    </Sheet>
  );
}
