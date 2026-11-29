import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../src/data/db';
import { bootstrap, DEFAULT_PREFERENCES } from '../src/data/bootstrap';
import { getHomeLayout, setHomeLayout } from '../src/data/widgets';
import { taskSchema } from '../src/data/schema';
import { uid } from '../src/lib/id';

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe('IndexedDB persistence', () => {
  it('creates a local profile and preferences once', async () => {
    const first = await bootstrap();
    const second = await bootstrap();
    expect(first.profile.id).toBe(second.profile.id);
    expect(second.preferences).toEqual(DEFAULT_PREFERENCES);
  });

  it('persists tasks across a database reopen', async () => {
    const now = new Date().toISOString();
    const task = taskSchema.parse({
      id: uid('task'), title: 'Study biology', description: '', subjectId: null,
      priority: 'high', dueDate: '2026-11-30', dueTime: '09:00', durationMin: 45,
      status: 'todo', tags: [], recurrence: 'none', completedAt: null,
      archived: false, deletedAt: null, goalId: null, createdAt: now, updatedAt: now,
    });
    await db.tasks.add(task);
    await db.close();
    await db.open();
    const stored = await db.tasks.get(task.id);
    expect(stored?.title).toBe('Study biology');
  });

  it('persists dashboard layout preferences', async () => {
    await setHomeLayout({ hidden: ['notes'], order: ['plan', 'overview'] });
    const layout = await getHomeLayout();
    expect(layout.hidden).toContain('notes');
    expect(layout.order[0]).toBe('plan');
  });
});
