import { useAppStore } from "@/lib/store";
import type {
  AnalyticsSnapshot,
  Profile,
  ProgressRecord,
  ProgressSummary,
} from "@/services/api";
import { cacheRead, cacheWrite } from "@/services/cache";

const BACKUP_KIND = "highfive-backup";
const BACKUP_VERSION = 1;

type ProgressEntry = { summary: ProgressSummary; recent: ProgressRecord[] };

export type BackupFile = {
  kind: typeof BACKUP_KIND;
  version: number;
  exported_at: string;
  current_profile_id: string | null;
  profiles: Profile[];
  progress: Record<string, ProgressEntry>;
  analytics: Record<string, AnalyticsSnapshot>;
};

export function buildBackup(): BackupFile {
  const { profiles, currentProfileId } = useAppStore.getState();
  const progress: Record<string, ProgressEntry> = {};
  const analytics: Record<string, AnalyticsSnapshot> = {};
  for (const profile of profiles) {
    const cachedProgress = cacheRead<ProgressEntry>(`progress:${profile.id}`);
    if (cachedProgress) progress[profile.id] = cachedProgress.data;
    const cachedAnalytics = cacheRead<AnalyticsSnapshot>(`analytics:${profile.id}`);
    if (cachedAnalytics) analytics[profile.id] = cachedAnalytics.data;
  }
  return {
    kind: BACKUP_KIND,
    version: BACKUP_VERSION,
    exported_at: new Date().toISOString(),
    current_profile_id: currentProfileId,
    profiles,
    progress,
    analytics,
  };
}

export function downloadBackup(): void {
  const backup = buildBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `highfive-backup-${backup.exported_at.slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export type RestoreResult = { profiles: number; progressEntries: number };

export async function restoreBackup(file: File): Promise<RestoreResult> {
  const backup = parseBackup(await file.text());

  cacheWrite("profiles", backup.profiles);
  for (const [profileId, entry] of Object.entries(backup.progress)) {
    cacheWrite(`progress:${profileId}`, entry);
  }
  for (const [profileId, snapshot] of Object.entries(backup.analytics ?? {})) {
    cacheWrite(`analytics:${profileId}`, snapshot);
  }

  const store = useAppStore.getState();
  store.setProfiles(backup.profiles);
  if (
    backup.current_profile_id &&
    backup.profiles.some((p) => p.id === backup.current_profile_id)
  ) {
    store.switchProfile(backup.current_profile_id);
  }

  return {
    profiles: backup.profiles.length,
    progressEntries: Object.keys(backup.progress).length,
  };
}

function parseBackup(raw: string): BackupFile {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("that file isn't valid json.");
  }
  if (!isBackupFile(parsed)) {
    throw new Error("that file doesn't look like a highfive backup.");
  }
  if (parsed.version > BACKUP_VERSION) {
    throw new Error("that backup came from a newer version of the app.");
  }
  return parsed;
}

function isBackupFile(value: unknown): value is BackupFile {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    v.kind === BACKUP_KIND &&
    typeof v.version === "number" &&
    Array.isArray(v.profiles) &&
    v.profiles.every(isProfileShape) &&
    typeof v.progress === "object" &&
    v.progress !== null &&
    (v.analytics === undefined || (typeof v.analytics === "object" && v.analytics !== null))
  );
}

function isProfileShape(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === "string" && typeof v.display_name === "string";
}
