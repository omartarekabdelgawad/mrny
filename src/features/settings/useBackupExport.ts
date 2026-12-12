import { useRepositories } from '../../app/RepositoriesContext';
import { saveFile } from '../../data/services/files';
import type { BackupData } from '../../domain/backup';
import { createBackup } from '../../domain/backup';
import { dayKey } from '../../domain/weeks';

/**
 * Saves a backup file. Used by Settings and by the reminder on the start page.
 * `data` must be loaded before the tap: iOS opens the share sheet only directly after one.
 */
export function useBackupExport(data: BackupData | undefined) {
  const repos = useRepositories();
  return async () => {
    if (!data) return;
    const at = Date.now();
    // The file itself also remembers that this backup was made.
    const backup = createBackup({ ...data, settings: { ...data.settings, lastBackupAt: at } }, at);
    const result = await saveFile(`mrny-backup-${dayKey(at)}.json`, JSON.stringify(backup));
    if (result === 'saved') await repos.settings.markBackedUp(at);
  };
}
