import { useRef, type ReactNode } from 'react';
import { Button } from '../../components/Button';
import { ListCard } from '../../components/Card';
import { LineIcon, type LineIconName } from '../../components/LineIcon';
import { Logo } from '../../components/Logo';
import { Pressable } from '../../components/Pressable';
import { Screen, ScreenTitle, SectionLabel, TopBar } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { NicknameSheet } from '../welcome/NicknameSheet';
import { Tour } from '../welcome/Tour';
import styles from './Settings.module.css';
import { useSettingsViewModel } from './useSettingsViewModel';

export function SettingsView() {
  const vm = useSettingsViewModel();
  const fileInput = useRef<HTMLInputElement>(null);
  if (!vm) return <Screen>{null}</Screen>;

  return (
    <Screen>
      <TopBar onBack={vm.goBack} />
      <ScreenTitle small>Settings</ScreenTitle>

      <SectionLabel>You</SectionLabel>
      <ListCard>
        <Pressable className={styles.row} onClick={vm.editName}>
          <span>Nickname</span>
          <span className={styles.link}>
            {vm.nickname || 'Add'}
            <LineIcon name="right" size={18} strokeWidth={2.4} className={styles.chevron} />
          </span>
        </Pressable>
      </ListCard>

      <SectionLabel>Workout</SectionLabel>
      <ListCard>
        <Row label="Default rest">
          <Stepper value={vm.rest} less="Less rest" more="More rest" onLess={vm.lessRest} onMore={vm.moreRest} />
        </Row>
        <Row label="Weekly goal">
          <Stepper value={vm.goal} less="Lower weekly goal" more="Raise weekly goal" onLess={vm.lowerGoal} onMore={vm.raiseGoal} />
        </Row>
        <SwitchRow
          label="Mohanad increase"
          detail="One more set goes up each workout"
          on={vm.increase}
          onToggle={vm.toggleIncrease}
        />
        <Row label="Weight unit">
          <span className={styles.value}>kg</span>
        </Row>
      </ListCard>

      <SectionLabel>Backup</SectionLabel>
      <ListCard>
        <ActionRow icon="upload" label="Export backup" detail={vm.lastBackup} onClick={() => void vm.exportBackup()} />
        <ActionRow icon="download" label="Import backup" onClick={() => fileInput.current?.click()} />
      </ListCard>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Cleared, so choosing the same file again still works.
          event.target.value = '';
          if (file) void vm.readFile(file);
        }}
      />

      <section className={styles.warning}>
        <LineIcon name="warning" size={22} className={styles.icon} />
        <p>
          Your workouts live only on this iPhone. Removing MRNY from your home screen deletes them, so export a backup to
          iCloud Drive now and then. Always open MRNY from its home-screen icon.
        </p>
      </section>

      <SectionLabel>About</SectionLabel>
      <ListCard>
        <Row label="Version">
          <span className={styles.value}>{vm.version}</span>
        </Row>
        <ActionRow icon="dumbbell" label="How MRNY works" detail="The short tour" onClick={vm.openTour} />
      </ListCard>
      <div className={styles.logo}>
        <Logo small />
      </div>

      {vm.showsTour && <Tour onClose={vm.closeTour} />}
      {vm.editingName && <NicknameSheet nickname={vm.nickname} onSave={vm.saveName} onClose={vm.closeName} />}
      {vm.pending && (
        <Sheet title="Restore this backup?" onClose={vm.cancelImport}>
          <p className={styles.text}>Backup from {vm.pending.date}, with:</p>
          <ul className={styles.contents}>
            {vm.pending.contents.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className={styles.text}>
            It replaces everything in MRNY now, including {vm.pending.replaces}. You can't undo this.
          </p>
          <Button variant="primary" onClick={() => void vm.confirmImport()}>
            Replace my data
          </Button>
          <Button onClick={vm.cancelImport}>Cancel</Button>
        </Sheet>
      )}
      {vm.message && (
        <Sheet title="Import backup" onClose={vm.closeMessage}>
          <p className={styles.text}>{vm.message}</p>
          <Button variant="primary" onClick={vm.closeMessage}>
            OK
          </Button>
        </Sheet>
      )}
    </Screen>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.row}>
      <span>{label}</span>
      {children}
    </div>
  );
}

function SwitchRow(props: { label: string; detail: string; on: boolean; onToggle: () => void }) {
  return (
    <Pressable className={styles.row} role="switch" aria-checked={props.on} onClick={props.onToggle}>
      <span className={styles.actionText}>
        <span>{props.label}</span>
        <span className={styles.detail}>{props.detail}</span>
      </span>
      <span className={styles.switch} data-on={props.on} aria-hidden="true">
        <span className={styles.knob} />
      </span>
    </Pressable>
  );
}

function ActionRow(props: { icon: LineIconName; label: string; detail?: string; onClick: () => void }) {
  return (
    <Pressable className={styles.row} onClick={props.onClick}>
      <LineIcon name={props.icon} strokeWidth={2.2} className={styles.icon} />
      <span className={styles.actionText}>
        <span className={styles.action}>{props.label}</span>
        {props.detail && <span className={styles.detail}>{props.detail}</span>}
      </span>
      <LineIcon name="right" size={18} strokeWidth={2.4} className={styles.chevron} />
    </Pressable>
  );
}

function Stepper(props: { value: string; less: string; more: string; onLess: () => void; onMore: () => void }) {
  return (
    <span className={styles.stepper}>
      <Pressable className={styles.step} onClick={props.onLess} aria-label={props.less}>
        <LineIcon name="minus" size={18} strokeWidth={2.6} />
      </Pressable>
      <span className={styles.stepValue} aria-live="polite">
        {props.value}
      </span>
      <Pressable className={styles.step} onClick={props.onMore} aria-label={props.more}>
        <LineIcon name="plus" size={18} strokeWidth={2.6} />
      </Pressable>
    </span>
  );
}
