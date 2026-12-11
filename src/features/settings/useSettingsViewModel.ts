import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { version } from '../../../package.json';
import { useRepositories } from '../../app/RepositoriesContext';
import { useGoBack } from '../../app/useGoBack';
import { saveFile } from '../../data/services/files';
import { refreshAwards } from '../../data/services/refreshAwards';
import { createBackup, parseBackup, type Backup } from '../../domain/backup';
import { formatClock, formatDay, plural } from '../../domain/format';
import { REST_STEP_SECONDS } from '../../domain/settings';
import { dayKey } from '../../domain/weeks';

export function useSettingsViewModel() {
  const repos = useRepositories();
  const goBack = useGoBack('/');
  // Loaded ahead of time: iOS opens the share sheet only directly after a tap.
  const data = useLiveQuery(() => repos.backup.readAll(), [repos]);
  const [pending, setPending] = useState<Backup | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [showsTour, setShowsTour] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!data) return null;
  const { settings } = data;
  const now = Date.now();

  return {
    goBack,
    version,
    rest: formatClock(settings.defaultRestSeconds * 1000),
    lessRest: () => void repos.settings.setDefaultRest(settings.defaultRestSeconds - REST_STEP_SECONDS),
    moreRest: () => void repos.settings.setDefaultRest(settings.defaultRestSeconds + REST_STEP_SECONDS),
    goal: String(settings.weeklyGoal),
    lowerGoal: () => void repos.settings.setWeeklyGoal(settings.weeklyGoal - 1),
    raiseGoal: () => void repos.settings.setWeeklyGoal(settings.weeklyGoal + 1),
    nickname: settings.nickname ?? '',
    editingName,
    editName: () => setEditingName(true),
    closeName: () => setEditingName(false),
    saveName: (nickname: string) => {
      void repos.settings.setNickname(nickname);
      setEditingName(false);
    },
    showsTour,
    openTour: () => setShowsTour(true),
    closeTour: () => setShowsTour(false),
    increase: settings.mohanadIncrease ?? false,
    toggleIncrease: () => void repos.settings.setMohanadIncrease(!settings.mohanadIncrease),
    lastBackup: settings.lastBackupAt ? `Last backup: ${formatDay(settings.lastBackupAt, now)}` : 'No backup yet',

    exportBackup: async () => {
      const at = Date.now();
      // The file itself also remembers that this backup was made.
      const backup = createBackup({ ...data, settings: { ...settings, lastBackupAt: at } }, at);
      const result = await saveFile(`mrny-backup-${dayKey(at)}.json`, JSON.stringify(backup));
      if (result === 'saved') await repos.settings.markBackedUp(at);
    },

    readFile: async (file: File) => {
      const result = parseBackup(await file.text());
      if (result.ok) setPending(result.backup);
      else setMessage(`${result.error} Nothing was changed.`);
    },
    pending: pending && {
      date: formatDay(pending.exportedAt, now),
      contents: [
        plural(pending.data.sessions.length, 'workout'),
        plural(pending.data.sets.length, 'set'),
        plural(pending.data.templates.length, 'workout day'),
        plural(pending.data.exercises.length, 'exercise'),
        plural(pending.data.bodyWeight.length, 'body weight'),
        plural(pending.data.earnedAwards.length, 'award'),
      ],
      replaces: plural(data.sessions.length, 'workout'),
    },
    cancelImport: () => setPending(null),
    confirmImport: async () => {
      if (!pending) return;
      try {
        await repos.backup.replaceAll(pending.data);
        await refreshAwards(repos, { celebrate: false });
        setMessage('Your backup is restored.');
      } catch {
        setMessage('The backup could not be restored. Nothing was changed.');
      }
      setPending(null);
    },
    message,
    closeMessage: () => setMessage(null),
  };
}
