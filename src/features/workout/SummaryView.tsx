import { Button } from '../../components/Button';
import { Card, PRBadge, StatGrid, StatTile } from '../../components/Card';
import { IconTile } from '../../components/Exercise';
import { LineIcon } from '../../components/LineIcon';
import { Screen } from '../../components/Screen';
import styles from './Summary.module.css';
import { useSummaryViewModel } from './useSummaryViewModel';

export function SummaryView() {
  const vm = useSummaryViewModel();
  if (!vm) return <Screen tabs={false}>{null}</Screen>;
  const change = vm.templateChange;

  return (
    <Screen tabs={false}>
      <header className={styles.header}>
        <span className={styles.circle}>
          <LineIcon name="check" size={38} strokeWidth={3} />
        </span>
        <h1 className={styles.title}>{vm.title}</h1>
        <p className={styles.subtitle}>{vm.subtitle}</p>
      </header>

      <StatGrid>
        {vm.stats.map((stat) => (
          <StatTile key={stat.label} {...stat} />
        ))}
      </StatGrid>

      {vm.prs.length > 0 && (
        <Card tone="glow" aria-label="New personal records">
          <span className={styles.badge}>
            <PRBadge>{vm.prTitle}</PRBadge>
          </span>
          {vm.prs.map((pr) => (
            <div key={pr.id} className={styles.pr}>
              <IconTile iconId={pr.iconId} size="sm" />
              <span className={styles.prText}>
                <span className={styles.prName}>{pr.name}</span>
                <span className={styles.prWas}>{pr.was}</span>
              </span>
              <span className={styles.prNow}>{pr.now}</span>
            </div>
          ))}
        </Card>
      )}

      {vm.volumes.length > 0 && (
        <Card aria-label="Volume per exercise">
          <h2 className={styles.heading}>Volume per exercise</h2>
          {vm.volumes.map((item) => (
            <div key={item.id} className={styles.pr}>
              <IconTile iconId={item.iconId} size="sm" />
              <span className={styles.prText}>
                <span className={styles.prName}>{item.name}</span>
                <span className={styles.prWas}>{item.sets}</span>
              </span>
              <span className={styles.volume}>{item.kg}</span>
            </div>
          ))}
        </Card>
      )}

      {change && (
        <Card tone="tint">
          <p className={styles.change}>
            You {change.added && <>added <b>{change.added}</b></>}
            {change.added && change.skipped && ' and '}
            {change.skipped && <>skipped <b>{change.skipped}</b></>}. Update your {change.day} day?
          </p>
          <div className={styles.buttons}>
            <Button variant="tint" onClick={vm.keepTemplate}>
              Keep as is
            </Button>
            <Button variant="primary" onClick={vm.updateTemplate}>
              Update day
            </Button>
          </div>
        </Card>
      )}

      <Button variant="white" onClick={vm.done}>
        Done
      </Button>
    </Screen>
  );
}
