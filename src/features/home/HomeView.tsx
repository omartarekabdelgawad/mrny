import { Button } from '../../components/Button';
import { EmptyState } from '../../components/Card';
import { DayIcon } from '../../components/DayIcon';
import { LineIcon } from '../../components/LineIcon';
import { Pressable, PressableLink } from '../../components/Pressable';
import { Screen, ScreenTitle, SectionTitle } from '../../components/Screen';
import { ConfirmSheet, Sheet } from '../../components/Sheet';
import { GoalRing } from './GoalRing';
import styles from './HomeView.module.css';
import { useHomeViewModel, type DayCard } from './useHomeViewModel';

export function HomeView() {
  const vm = useHomeViewModel();
  if (!vm) return <Screen>{null}</Screen>;

  return (
    <Screen>
      <ScreenTitle
        action={
          <PressableLink to="/settings" className={styles.settings} aria-label="Settings">
            <LineIcon name="sliders" />
          </PressableLink>
        }
      >
        MRNY
      </ScreenTitle>

      {vm.resume && (
        <PressableLink to="/workout" className={styles.resume}>
          <span className={styles.resumeText}>
            <span className={styles.resumeLabel}>Resume workout</span>
            <span className={styles.resumeName}>{vm.resume.name}</span>
          </span>
          <span className={styles.resumeClock}>{vm.resume.clock}</span>
          <LineIcon name="right" strokeWidth={2.6} />
        </PressableLink>
      )}

      {vm.showInstallHint && (
        <p className={styles.hint}>
          <LineIcon name="upload" size={22} />
          <span>
            On your iPhone, open this page in Safari, tap Share, then <b>Add to Home Screen</b>. Log your workouts only in
            that app, because it keeps its own data.
          </span>
        </p>
      )}

      {vm.backup && (
        <section className={styles.backup} aria-label="Backup reminder">
          <div className={styles.backupTop}>
            <LineIcon name="upload" size={22} />
            <div>
              <h2 className={styles.backupTitle}>Time for a backup</h2>
              <p className={styles.backupText}>{vm.backup.text}</p>
            </div>
          </div>
          <div className={styles.backupButtons}>
            <Button variant="tint" onClick={vm.backup.later}>
              Later
            </Button>
            <Button variant="primary" onClick={vm.backup.now} disabled={!vm.backup.ready}>
              Back up now
            </Button>
          </div>
        </section>
      )}

      <section className={styles.week} aria-label="This week">
        <div className={styles.weekTop}>
          <GoalRing text={vm.ring.text} fraction={vm.ring.fraction} />
          <div className={styles.weekText}>
            <span className={styles.label}>This week</span>
            <span className={styles.headline}>{vm.ring.headline}</span>
            <ul className={styles.days}>
              {vm.days.map((day) => (
                <li key={day.name} className={styles.day} aria-label={`${day.name}${day.trained ? ', trained' : ''}`}>
                  <span className={day.today ? styles.letterToday : styles.letter}>{day.letter}</span>
                  <span className={styles.dot} data-trained={day.trained} data-today={day.today} />
                </li>
              ))}
            </ul>
          </div>
        </div>
        <PressableLink to="/awards" className={styles.streak}>
          <LineIcon name="flame" size={22} className={styles.flame} />
          <span className={styles.streakText}>{vm.streak}</span>
          <span className={styles.awards}>
            Awards
            <LineIcon name="right" size={16} strokeWidth={2.6} />
          </span>
        </PressableLink>
      </section>

      <SectionTitle
        action={
          <span className={styles.actions}>
            <Button variant="text" onClick={vm.startEmpty} disabled={Boolean(vm.resume)}>
              Empty workout
            </Button>
            <PressableLink to="/days" className={styles.edit}>
              Edit
            </PressableLink>
            <Pressable className={styles.view} onClick={vm.toggleCompact} aria-pressed={vm.compact} aria-label="Compact list">
              <LineIcon name={vm.compact ? 'cards' : 'rows'} size={20} />
            </Pressable>
          </span>
        }
      >
        Your days
      </SectionTitle>

      {vm.cards.length === 0 && (
        <EmptyState title="Create your first workout day">
          <p>A workout day is a list of exercises you do together, for example Chest &amp; Triceps.</p>
          <PressableLink to="/days/new" className={styles.create}>
            New workout day
          </PressableLink>
        </EmptyState>
      )}

      {vm.compact ? (
        <ul className={styles.rows}>
          {vm.cards.map((card) => (
            <li key={card.id} className={styles.row}>
              <span className={styles.rowIcon}>
                <DayIcon icon={card.icon} size={36} />
              </span>
              <span className={styles.rowText}>
                <span className={styles.rowName}>{card.name}</span>
                <span className={styles.rowMeta}>{card.meta}</span>
              </span>
              <PlayButton card={card} small disabled={Boolean(vm.resume)} onStart={vm.startDay} />
            </li>
          ))}
        </ul>
      ) : (
        vm.cards.map((card) => (
          <article key={card.id} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={styles.cardIcon}>
                <DayIcon icon={card.icon} />
              </span>
              <PlayButton card={card} disabled={Boolean(vm.resume)} onStart={vm.startDay} />
            </div>
            <div>
              <h3 className={styles.cardName}>{card.name}</h3>
              <p className={styles.cardMeta}>{card.meta}</p>
            </div>
            <ul className={styles.chips}>
              {card.chips.map((chip) => (
                <li key={chip} className={styles.chip}>
                  {chip}
                </li>
              ))}
            </ul>
          </article>
        ))
      )}

      <Button icon="plus" variant="tint" onClick={vm.logPast}>
        Log a past workout
      </Button>

      {vm.asking && (
        <ConfirmSheet
          key="start"
          title={vm.asking.title}
          message="Are you sure? The timer waits until you press Start on the next screen."
          confirmLabel="Yes"
          onConfirm={vm.confirmStart}
          onClose={vm.cancelStart}
        />
      )}

      {vm.showDataWarning && (
        <Sheet title="Your data lives here" onClose={vm.dismissDataWarning}>
          <p className={styles.warning}>
            Your workouts are saved only on this iPhone. Always open MRNY from its home-screen icon, and don't delete that
            icon: it deletes your workouts too. Export a backup in Settings now and then.
          </p>
          <Button variant="primary" onClick={vm.dismissDataWarning}>
            Got it
          </Button>
        </Sheet>
      )}
    </Screen>
  );
}

function PlayButton(props: { card: DayCard; small?: boolean; disabled: boolean; onStart: (id: string) => void }) {
  return (
    <Pressable
      className={props.small ? styles.playSmall : styles.play}
      onClick={() => props.onStart(props.card.id)}
      disabled={props.disabled}
      aria-label={`Start ${props.card.name}`}
    >
      <svg width={props.small ? 20 : 26} height={props.small ? 20 : 26} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
      </svg>
    </Pressable>
  );
}
