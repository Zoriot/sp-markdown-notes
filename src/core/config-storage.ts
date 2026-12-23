import type { MarkdownNotesConfig } from './types';

export const MARKDOWN_NOTES_CONFIG_STORAGE_KEY = 'markdown-notes-config-v1';

export const DEFAULT_SCAN_TIMEOUT_SECONDS = 60;
export const MIN_SCAN_TIMEOUT_SECONDS = 5;
// Super Productivity rejects node script timeouts above 5 minutes.
export const MAX_SCAN_TIMEOUT_SECONDS = 300;

export const normalizeScanTimeoutSeconds = (value: unknown): number => {
  const parsed = typeof value === 'string' && value.trim() ? Number(value) : value;
  if (typeof parsed !== 'number' || !Number.isFinite(parsed)) {
    return DEFAULT_SCAN_TIMEOUT_SECONDS;
  }
  return Math.min(
    MAX_SCAN_TIMEOUT_SECONDS,
    Math.max(MIN_SCAN_TIMEOUT_SECONDS, Math.round(parsed)),
  );
};

export const emptyMarkdownNotesConfig = (): MarkdownNotesConfig => ({
  rootPath: '',
  projectMappings: {},
  scanTimeoutSeconds: DEFAULT_SCAN_TIMEOUT_SECONDS,
});

const emptyConfig = emptyMarkdownNotesConfig;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const parseMarkdownNotesConfig = (value: unknown): MarkdownNotesConfig => {
  if (!isRecord(value)) return emptyConfig();
  const projectMappings = isRecord(value.projectMappings)
    ? Object.fromEntries(
        Object.entries(value.projectMappings).filter(
          (entry): entry is [string, string] => typeof entry[1] === 'string',
        ),
      )
    : {};
  return {
    rootPath: typeof value.rootPath === 'string' ? value.rootPath : '',
    projectMappings,
    scanTimeoutSeconds: normalizeScanTimeoutSeconds(value.scanTimeoutSeconds),
  };
};

export const loadMarkdownNotesConfig = (): MarkdownNotesConfig => {
  try {
    const raw = globalThis.localStorage?.getItem(MARKDOWN_NOTES_CONFIG_STORAGE_KEY);
    if (!raw) return emptyConfig();
    return parseMarkdownNotesConfig(JSON.parse(raw) as unknown);
  } catch {
    return emptyConfig();
  }
};

export const saveMarkdownNotesConfig = (config: MarkdownNotesConfig): void => {
  globalThis.localStorage?.setItem(
    MARKDOWN_NOTES_CONFIG_STORAGE_KEY,
    JSON.stringify(parseMarkdownNotesConfig(config)),
  );
};
