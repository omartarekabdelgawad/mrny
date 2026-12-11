import { DayIcon } from '../../components/DayIcon';
import { LineIcon } from '../../components/LineIcon';
import { Pressable } from '../../components/Pressable';
import { SectionLabel } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { iconKey } from '../../domain/dayIcon';
import { DAY_ICON_SECTIONS, type CustomDayIcon, type DayIconChoice } from '../../models/dayIcons';
import styles from './Days.module.css';

interface DayIconPickerProps {
  /** Undefined = automatic. */
  selected: DayIconChoice | undefined;
  automatic: DayIconChoice;
  /** The icons I made before. */
  own: CustomDayIcon[];
  onChoose: (icon: DayIconChoice | undefined) => void;
  onMake: () => void;
  onClose: () => void;
}

export function DayIconPicker({ selected, automatic, own, onChoose, onMake, onClose }: DayIconPickerProps) {
  const isSelected = (icon: DayIconChoice) => selected !== undefined && iconKey(icon) === iconKey(selected);
  const option = (icon: DayIconChoice, name: string) => (
    <Pressable key={iconKey(icon)} className={styles.iconOption} aria-pressed={isSelected(icon)} onClick={() => onChoose(icon)}>
      <DayIcon icon={icon} size={60} />
      <span>{name}</span>
    </Pressable>
  );

  return (
    <Sheet title="Choose an icon" onClose={onClose} full>
      <Pressable className={styles.automatic} aria-pressed={!selected} onClick={() => onChoose(undefined)}>
        <DayIcon icon={automatic} size={48} />
        <span className={styles.automaticText}>
          <span className={styles.iconTitle}>Automatic</span>
          <span className={styles.meta}>Follows the name and exercises of this day</span>
        </span>
      </Pressable>
      <Pressable className={styles.automatic} onClick={onMake}>
        <span className={styles.makeIcon}>
          <LineIcon name="plus" strokeWidth={2.4} />
        </span>
        <span className={styles.automaticText}>
          <span className={styles.iconTitle}>Make your own</span>
          <span className={styles.meta}>Choose the muscles on the body</span>
        </span>
        <LineIcon name="right" size={18} strokeWidth={2.4} />
      </Pressable>

      {own.length > 0 && (
        <section className={styles.iconSection}>
          <SectionLabel>Your own</SectionLabel>
          <div className={styles.iconGrid}>{own.map((icon, index) => option(icon, `Custom ${index + 1}`))}</div>
        </section>
      )}
      {DAY_ICON_SECTIONS.map((section) => (
        <section key={section.title} className={styles.iconSection}>
          <SectionLabel>{section.title}</SectionLabel>
          <div className={styles.iconGrid}>{section.icons.map((icon) => option(icon.id, icon.name))}</div>
        </section>
      ))}
    </Sheet>
  );
}
