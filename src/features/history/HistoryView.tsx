import { Button, IconButton } from '../../components/Button';
import { EmptyState, PRBadge } from '../../components/Card';
import { LineIcon } from '../../components/LineIcon';
import { Screen, ScreenTitle, SectionTitle } from '../../components/Screen';
import styles from './History.module.css';
import { LogPastSheet } from './LogPastSheet';
import { useHistoryViewModel } from './useHistoryViewModel';

export function HistoryView() {
  const vm = useHistoryViewModel();
  if (vm.loading) return <Screen>{null}</Screen>;

  return (
    <Screen>
      <ScreenTitle action={<IconButton icon="plus" variant="accent" label="Log past workout" onClick={vm.startLog} />}>History</ScreenTitle>

      {vm.drafts.map((draft) => (
        <button key={draft.id} type="button" className={styles.draft} onClick={draft.open}>
          <span className={styles.sessionText}>
            <span className={styles.draftLabel}>Not saved yet</span>
            <span className={styles.draftText}>{draft.text}</span>
          </span>
          <LineIcon name="right" size={18} strokeWidth={2.4} className={styles.chevron} />
        </button>
      ))}

      <section className={styles.calendar} aria-label={`${vm.month} calendar`}>
        <header className={styles.month}>
          <IconButton icon="left" variant="plain" label="Previous month" onClick={vm.previousMonth} />
          <div className={styles.monthText}>
            <h2 className={styles.monthName}>{vm.month}</h2>
            <span className={styles.monthSummary}>{vm.monthSummary}</span>
          </div>
          <IconButton icon="right" variant="plain" label="Next month" onClick={vm.nextMonth} disabled={!vm.nextMonth} />
        </header>
        <div className={styles.weekdays} aria-hidden="true">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter, index) => (
            <span key={index}>{letter}</span>
          ))}
        </div>
        <div className={styles.grid}>
          {vm.days.map((day, index) => (
            <button
              key={day.key}
              type="button"
              className={styles.day}
              style={index === 0 ? { gridColumnStart: vm.blanks + 1 } : undefined}
              data-trained={day.trained}
              data-today={day.today}
              data-selected={day.selected}
              onClick={day.select}
              disabled={!day.select}
              aria-label={day.label}
              aria-pressed={day.selected}
            >
              <span className={styles.number}>{day.number}</span>
              <span className={styles.dot} />
            </button>
          ))}
        </div>
      </section>

      <SectionTitle
        action={
          vm.showAll && (
            <Button variant="text" onClick={vm.showAll}>
              Show month
            </Button>
          )
        }
      >
        {vm.listTitle}
      </SectionTitle>

      {vm.sessions.length === 0 && (
        <EmptyState title="Nothing here yet">
          <p>{vm.emptyText}</p>
        </EmptyState>
      )}
      {vm.sessions.map((session) => (
        <button key={session.id} type="button" className={styles.session} onClick={() => vm.open(session.id)}>
          <span className={styles.date}>
            <span className={styles.dateWeekday}>{session.weekday}</span>
            <span className={styles.dateDay}>{session.day}</span>
          </span>
          <span className={styles.sessionText}>
            <span className={styles.sessionTop}>
              <span className={styles.sessionName}>{session.name}</span>
              {session.pr && <PRBadge>{session.pr}</PRBadge>}
            </span>
            <span className={styles.sessionMeta}>{session.meta}</span>
          </span>
          <LineIcon name="right" size={18} strokeWidth={2.4} className={styles.chevron} />
        </button>
      ))}

      {vm.logDay && <LogPastSheet key={vm.logDay} day={vm.logDay} onClose={vm.closeLog} />}
    </Screen>
  );
}
