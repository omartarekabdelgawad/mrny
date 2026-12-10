import { Button, IconButton } from '../../components/Button';
import { Card, StatGrid, StatTile } from '../../components/Card';
import { NumberField } from '../../components/Field';
import { Pressable } from '../../components/Pressable';
import { Screen, ScreenTitle } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { TrendChart } from '../../components/TrendChart';
import styles from './Progress.module.css';
import { useProgressViewModel } from './useProgressViewModel';

export function ProgressView() {
  const vm = useProgressViewModel();
  if (!vm) return <Screen>{null}</Screen>;
  const { bodyWeight, log } = vm;

  return (
    <Screen>
      <ScreenTitle>Progress</ScreenTitle>

      <div className={styles.week}>
        <IconButton icon="left" variant="plain" label="Previous week" onClick={vm.week.previous} />
        <div className={styles.weekText} aria-live="polite">
          <h2 className={styles.weekTitle}>{vm.week.title}</h2>
          <span className={styles.small}>{vm.week.dates}</span>
        </div>
        <IconButton icon="right" variant="plain" label="Next week" onClick={vm.week.next} disabled={!vm.week.next} />
      </div>

      <StatGrid>
        {vm.stats.map((stat) => (
          <StatTile key={stat.label} {...stat} />
        ))}
      </StatGrid>

      <Card>
        <div className={styles.between}>
          <h2 className={styles.label}>Sets per muscle</h2>
          <span className={styles.label}>{vm.totalSets}</span>
        </div>
        <ul className={styles.muscles}>
          {vm.muscles.map((muscle) => (
            <li key={muscle.name} className={styles.muscle}>
              <span>{muscle.name}</span>
              <span className={styles.track}>
                <span className={styles.fill} style={{ transform: `translateX(${muscle.percent - 100}%)` }} />
              </span>
              <span className={styles.count}>{muscle.sets}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <div className={styles.between}>
          <h2 className={styles.label}>Body weight</h2>
          <Pressable className={styles.log} onClick={log.start}>
            + Log
          </Pressable>
        </div>
        {bodyWeight.latest ? (
          <div className={styles.weight}>
            <span className={styles.weightValue}>
              {bodyWeight.latest}
              <span className={styles.weightUnit}>kg</span>
            </span>
            {bodyWeight.change && <span className={styles.change}>{bodyWeight.change}</span>}
          </div>
        ) : (
          <p className={styles.small}>Log your weight to see how it changes.</p>
        )}
        {bodyWeight.chart && <TrendChart {...bodyWeight.chart} height={72} />}
      </Card>

      {log.open && (
        <Sheet title="Log body weight" onClose={log.cancel}>
          <NumberField label="Today, in kg" mode="decimal" value={log.value} onChange={log.setValue} large autoFocus />
          <Button variant="primary" onClick={() => void log.save()} disabled={!log.canSave}>
            Save
          </Button>
        </Sheet>
      )}
    </Screen>
  );
}
