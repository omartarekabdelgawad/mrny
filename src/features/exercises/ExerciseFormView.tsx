import { Button } from '../../components/Button';
import { Chips, SegmentedControl } from '../../components/Choice';
import { IconTile } from '../../components/Exercise';
import { SearchField, TextField } from '../../components/Field';
import { MachineIcon } from '../../components/MachineIcon';
import { Pressable } from '../../components/Pressable';
import { FormBar, Screen, SectionLabel } from '../../components/Screen';
import { ConfirmSheet } from '../../components/Sheet';
import styles from './Exercises.module.css';
import { useExerciseFormViewModel } from './useExerciseFormViewModel';

export function ExerciseFormView() {
  const vm = useExerciseFormViewModel();
  if (vm.loading) return <Screen tabs={false}>{null}</Screen>;

  return (
    <Screen tabs={false}>
      <FormBar title={vm.title} onCancel={vm.cancel} onSave={() => void vm.save()} canSave={vm.canSave} />

      <div className={styles.identity}>
        <IconTile iconId={vm.iconId} size="2xl" />
        <TextField label="Name" value={vm.name} onChange={vm.setName} placeholder="Hammer Iso Row" maxLength={50} />
      </div>

      <div className={styles.group}>
        <SectionLabel>Muscle group</SectionLabel>
        <Chips label="Muscle group" options={vm.muscleGroups} selected={vm.muscleGroup} onSelect={vm.setMuscleGroup} />
      </div>

      <div className={styles.group}>
        <SectionLabel>Equipment</SectionLabel>
        <SegmentedControl label="Equipment" options={vm.equipmentOptions} selected={vm.equipment} onSelect={vm.setEquipment} />
      </div>

      <TextField
        label="Setup note (optional)"
        value={vm.setupNote}
        onChange={vm.setSetupNote}
        placeholder="Seat 3 · chest pad 2"
        maxLength={80}
      />

      <div className={styles.group}>
        <SectionLabel trailing={vm.iconCount}>Icon</SectionLabel>
        <SearchField label="Search icons" placeholder="Search icons" value={vm.iconQuery} onChange={vm.setIconQuery} />
        <div className={styles.icons}>
          {vm.icons.map((icon) => (
            <Pressable
              key={icon.id}
              className={icon.selected ? styles.iconOn : styles.icon}
              aria-label={icon.label}
              aria-pressed={icon.selected}
              onClick={() => vm.chooseIcon(icon.id)}
            >
              <MachineIcon id={icon.id} size={46} />
            </Pressable>
          ))}
        </div>
      </div>

      {vm.archiveLabel && <Button onClick={() => void vm.toggleArchive()}>{vm.archiveLabel}</Button>}
      {vm.confirmingArchive && (
        <ConfirmSheet
          title={`Archive ${vm.name}?`}
          message="It disappears from the library and the pickers. Its history stays, and you can restore it at the bottom of the library."
          confirmLabel="Archive"
          onConfirm={() => void vm.toggleArchive()}
          onClose={vm.closeArchive}
        />
      )}
    </Screen>
  );
}
