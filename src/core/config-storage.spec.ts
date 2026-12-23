import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SCAN_TIMEOUT_SECONDS,
  MARKDOWN_NOTES_CONFIG_STORAGE_KEY,
  loadMarkdownNotesConfig,
  normalizeScanTimeoutSeconds,
  saveMarkdownNotesConfig,
} from './config-storage';

const storage = new Map<string, string>();

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  },
});

test.beforeEach(() => storage.clear());

test('loadMarkdownNotesConfig: reads persisted config from local storage', () => {
  storage.set(
    MARKDOWN_NOTES_CONFIG_STORAGE_KEY,
    JSON.stringify({
      rootPath: '/notes',
      projectMappings: { ProjectA: 'project-a', ProjectB: 42 },
    }),
  );

  assert.deepEqual(loadMarkdownNotesConfig(), {
    rootPath: '/notes',
    projectMappings: {
      ProjectA: 'project-a',
    },
    scanTimeoutSeconds: DEFAULT_SCAN_TIMEOUT_SECONDS,
  });
});

  test('loadMarkdownNotesConfig: falls back to empty config when storage is missing or corrupt', () => {
    assert.deepEqual(loadMarkdownNotesConfig(), {
      rootPath: '',
      projectMappings: {},
      scanTimeoutSeconds: DEFAULT_SCAN_TIMEOUT_SECONDS,
    });
    storage.set(MARKDOWN_NOTES_CONFIG_STORAGE_KEY, '{bad json');
    assert.deepEqual(loadMarkdownNotesConfig(), {
      rootPath: '',
      projectMappings: {},
      scanTimeoutSeconds: DEFAULT_SCAN_TIMEOUT_SECONDS,
    });
  });

  test('saveMarkdownNotesConfig: persists config in local storage', () => {
    saveMarkdownNotesConfig({
      rootPath: '/notes',
      projectMappings: { ProjectA: 'project-a' },
      scanTimeoutSeconds: 120,
    });

    assert.equal(
      storage.get(MARKDOWN_NOTES_CONFIG_STORAGE_KEY),
      JSON.stringify({
        rootPath: '/notes',
        projectMappings: { ProjectA: 'project-a' },
        scanTimeoutSeconds: 120,
      }),
    );
  });

test('normalizeScanTimeoutSeconds: clamps to the host limits and defaults bad input', () => {
  assert.equal(normalizeScanTimeoutSeconds(120), 120);
  assert.equal(normalizeScanTimeoutSeconds('90'), 90);
  assert.equal(normalizeScanTimeoutSeconds(1), 5);
  assert.equal(normalizeScanTimeoutSeconds(10000), 300);
  assert.equal(normalizeScanTimeoutSeconds(undefined), DEFAULT_SCAN_TIMEOUT_SECONDS);
  assert.equal(normalizeScanTimeoutSeconds(''), DEFAULT_SCAN_TIMEOUT_SECONDS);
  assert.equal(normalizeScanTimeoutSeconds('abc'), DEFAULT_SCAN_TIMEOUT_SECONDS);
});
