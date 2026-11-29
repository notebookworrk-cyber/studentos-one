import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../src/data/db';
import { importLegacyBackup, previewLegacyBackup } from '../src/data/legacy';

const backup = JSON.stringify({
  app: 'studentos',
  version: 1,
  exportedAt: '2026-11-29T00:00:00.000Z',
  data: {
    'studentos.tasks.v1': JSON.stringify([
      { id: 'old-task', title: 'Finish physics worksheet', description: '', date: '2026-11-30', startTime: '09:00', duration: 45, priority: 'high', status: 'todo', tags: [], createdAt: '2026-11-29', updatedAt: '2026-11-29' },
    ]),
    'studentos.notes.v1': JSON.stringify([
      { id: 'old-note', title: 'Old notes', content: 'Imported content', category: 'Study', tags: [], folder: '', favorite: false, pinned: false, createdAt: '2026-11-29', updatedAt: '2026-11-29' },
    ]),
    'studentos.study.subjects.v1': JSON.stringify([
      { id: 'old-subject', name: 'Physics', objective: '', color: '#B98AFF', folder: 'Physics', topics: [{ id: 'old-topic', title: 'Motion', done: false }] },
    ]),
    'studentos.events.v1': JSON.stringify([]),
  },
});

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe('legacy backup import', () => {
  it('previews without writing', async () => {
    const preview = await previewLegacyBackup(backup);
    expect(preview.ok).toBe(true);
    expect(preview.tasks).toBe(1);
    expect(preview.notes).toBe(1);
    expect(preview.subjects).toBe(1);
    expect(await db.tasks.count()).toBe(0);
  });

  it('imports records with new identifiers and linked topics', async () => {
    const result = await importLegacyBackup(backup);
    expect(result.ok).toBe(true);
    expect(await db.tasks.count()).toBe(1);
    expect(await db.notes.count()).toBe(1);
    expect(await db.subjects.count()).toBe(1);
    expect(await db.chapters.count()).toBe(1);
    expect(await db.topics.count()).toBe(1);
    const task = await db.tasks.toArray();
    expect(task[0]?.title).toBe('Finish physics worksheet');
    expect(task[0]?.id).not.toBe('old-task');
    expect(task[0]?.deletedAt).toBeNull();
  });

  it('rejects invalid backups safely', async () => {
    const result = await importLegacyBackup('{"app":"other"}');
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
    expect(await db.tasks.count()).toBe(0);
  });
});
