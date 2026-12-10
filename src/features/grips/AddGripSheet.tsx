import { Button } from '../../components/Button';
import { ListCard } from '../../components/Card';
import { TextField } from '../../components/Field';
import { GripIcon } from '../../components/GripIcon';
import { Pressable } from '../../components/Pressable';
import { SectionLabel } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import styles from './Grips.module.css';
import { useAddGripViewModel, type AddGripProps } from './useAddGripViewModel';

export function AddGripSheet(props: AddGripProps) {
  const vm = useAddGripViewModel(props);

  return (
    <Sheet title="Add a grip" onClose={props.onClose} full>
      <TextField label="Custom grip" value={vm.name} onChange={vm.setName} placeholder="Fat rope" maxLength={30} />
      {vm.hint && <p className={styles.hint}>{vm.hint}</p>}
      <div className={styles.icons} role="group" aria-label="Icon">
        {vm.icons.map((icon) => (
          <Pressable
            key={icon.id}
            className={icon.selected ? styles.iconOn : styles.icon}
            aria-label={icon.name}
            aria-pressed={icon.selected}
            onClick={() => vm.chooseIcon(icon.id)}
          >
            <GripIcon id={icon.id} size={36} />
          </Pressable>
        ))}
      </div>
      <Button variant="primary" onClick={() => void vm.create()} disabled={!vm.canSave}>
        Save custom grip
      </Button>

      <SectionLabel>Or pick one from the list</SectionLabel>
      <ListCard>
        {vm.list.map((grip) => (
          <Pressable key={grip.id} className={styles.option} onClick={() => void vm.add(grip.id)}>
            <span className={styles.optionIcon}>
              <GripIcon id={grip.iconId} />
            </span>
            <span className={styles.optionName}>{grip.name}</span>
          </Pressable>
        ))}
      </ListCard>
    </Sheet>
  );
}
