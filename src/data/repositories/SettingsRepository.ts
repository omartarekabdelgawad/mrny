import { cleanNickname } from '../../domain/praise';
import { backupLater, changeWeeklyGoal, clampRest, defaultSettings } from '../../domain/settings';
import type { Settings } from '../../models/types';
import type { MrnyDb } from '../db';

export class SettingsRepository {
  constructor(private readonly db: MrnyDb) {}

  async get(): Promise<Settings> {
    return (await this.db.settings.get('settings')) ?? defaultSettings(Date.now());
  }

  setDefaultRest(seconds: number): Promise<void> {
    return this.change((settings) => ({ ...settings, defaultRestSeconds: clampRest(seconds) }));
  }

  setWeeklyGoal(goal: number): Promise<void> {
    return this.change((settings) => changeWeeklyGoal(settings, goal, Date.now()));
  }

  setMohanadIncrease(on: boolean): Promise<void> {
    return this.change((settings) => ({ ...settings, mohanadIncrease: on }));
  }

  setNickname(nickname: string): Promise<void> {
    return this.change((settings) => ({ ...settings, nickname: cleanNickname(nickname) }));
  }

  markBackedUp(at: number): Promise<void> {
    return this.change((settings) => ({ ...settings, lastBackupAt: at }));
  }

  remindBackupLater(now: number): Promise<void> {
    return this.change((settings) => ({ ...settings, backupLaterUntil: backupLater(now) }));
  }

  setFocusWorkout(focus: boolean): Promise<void> {
    return this.change((settings) => ({ ...settings, focusWorkout: focus }));
  }

  setCompactDays(compact: boolean): Promise<void> {
    return this.change((settings) => ({ ...settings, compactDays: compact }));
  }

  markWarningSeen(): Promise<void> {
    return this.change((settings) => ({ ...settings, warningSeen: true }));
  }

  /** The last page of the tour says the same as the warning about the data, so one of them is enough. */
  markTourSeen(readDataWarning: boolean): Promise<void> {
    return this.change((settings) => ({ ...settings, tourSeen: true, warningSeen: settings.warningSeen || readDataWarning }));
  }

  private async change(edit: (settings: Settings) => Settings): Promise<void> {
    await this.db.transaction('rw', this.db.settings, async () => {
      await this.db.settings.put(edit(await this.get()));
    });
  }
}
