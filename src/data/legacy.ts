import { z } from 'zod';
import { db } from './db';
import { taskSchema, noteSchema, subjectSchema, eventSchema } from './schema';
import { uid } from '../lib/id';

const envelope = z.object({
  app: z.literal('studentos'),
  version: z.number(),
  exportedAt: z.string().optional(),
  data: z.record(z.string()),
});

export interface ImportResult {
  ok: boolean;
  tasks: number;
  notes: number;
  subjects: number;
  events: number;
  skipped: string[];
  error?: string;
}

function parseArray(raw: string | undefined): unknown[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export async function previewLegacyBackup(raw: string): Promise<ImportResult> {
  const result: ImportResult = { ok: false, tasks: 0, notes: 0, subjects: 0, events: 0, skipped: [] };
  try {
    const env = envelope.parse(JSON.parse(raw));
    result.tasks = parseArray(env.data['studentos.tasks.v1']).length;
    result.notes = parseArray(env.data['studentos.notes.v1']).length;
    result.subjects = parseArray(env.data['studentos.study.subjects.v1']).length;
    result.events = parseArray(env.data['studentos.events.v1']).length;
    result.ok = true;
  } catch {
    result.error = 'That file is not a StudentOS backup.';
  }
  return result;
}

export async function importLegacyBackup(raw: string): Promise<ImportResult> {
  const result = await previewLegacyBackup(raw);
  if (!result.ok) return result;
  const env = envelope.parse(JSON.parse(raw));
  const now = new Date().toISOString();

  const oldTasks = parseArray(env.data['studentos.tasks.v1']);
  const oldNotes = parseArray(env.data['studentos.notes.v1']);
  const oldSubjects = parseArray(env.data['studentos.study.subjects.v1']);
  const oldEvents = parseArray(env.data['studentos.events.v1']);

  await db.transaction('rw', [db.tasks, db.notes, db.subjects, db.chapters, db.topics, db.events], async () => {
    for (const rawSubject of oldSubjects) {
      const s = record(rawSubject);
      if (!s.name) { result.skipped.push('A subject had no name'); continue; }
      const subjectId = uid('subject');
      const parsed = subjectSchema.safeParse({
        id: subjectId,
        name: String(s.name),
        color: str(s.color, '#B98AFF'),
        icon: 'study',
        level: '',
        year: '',
        description: str(s.objective),
        teacher: '',
        archived: false,
        createdAt: now,
        updatedAt: now,
      });
      if (!parsed.success) { result.skipped.push('A subject was invalid'); continue; }
      await db.subjects.put(parsed.data);
      const chapterId = uid('chapter');
      await db.chapters.put({
        id: chapterId, subjectId, title: 'Imported topics', description: '', order: 0,
        deadline: null, createdAt: now, updatedAt: now,
      });
      const topics = Array.isArray(s.topics) ? s.topics : [];
      let order = 0;
      for (const rawTopic of topics) {
        const t = record(rawTopic);
        if (!t.title) continue;
        await db.topics.put({
          id: uid('topic'), subjectId, chapterId, title: String(t.title), description: '',
          status: t.done === true ? 'completed' : 'not-started', order: order++, createdAt: now, updatedAt: now,
        });
      }
    }

    for (const rawTask of oldTasks) {
      const t = record(rawTask);
      if (!t.title) { result.skipped.push('A task had no title'); continue; }
      const parsed = taskSchema.safeParse({
        id: uid('task'), title: String(t.title), description: str(t.description), subjectId: null,
        priority: ['low', 'medium', 'high'].includes(String(t.priority)) ? t.priority : 'medium',
        dueDate: /^\d{4}-\d{2}-\d{2}$/.test(String(t.date)) ? String(t.date) : null,
        dueTime: typeof t.startTime === 'string' ? t.startTime : null,
        durationMin: Number(t.duration) || 0,
        status: ['todo', 'in-progress', 'completed'].includes(String(t.status)) ? t.status : 'todo',
        tags: Array.isArray(t.tags) ? t.tags.map(String) : [],
        recurrence: 'none', completedAt: typeof t.completedAt === 'string' ? t.completedAt : null,
        archived: false, deletedAt: null, goalId: null, createdAt: str(t.createdAt, now), updatedAt: str(t.updatedAt, now),
      });
      if (parsed.success) await db.tasks.put(parsed.data);
      else result.skipped.push('A task was invalid');
    }

    for (const rawNote of oldNotes) {
      const n = record(rawNote);
      if (!n.title && !n.content) { result.skipped.push('An empty note was skipped'); continue; }
      const content = str(n.content);
      const parsed = noteSchema.safeParse({
        id: uid('note'), title: str(n.title, 'Imported note'), content,
        plainText: content.replace(/<[^>]*>/g, ''), subjectId: null, chapterId: null, folderId: null,
        tags: Array.isArray(n.tags) ? n.tags.map(String) : [], favorite: n.favorite === true,
        pinned: n.pinned === true, template: 'personal', archived: false, deletedAt: null,
        createdAt: str(n.createdAt, now), updatedAt: str(n.updatedAt, now),
      });
      if (parsed.success) await db.notes.put(parsed.data);
      else result.skipped.push('A note was invalid');
    }

    for (const rawEvent of oldEvents) {
      const e = record(rawEvent);
      if (!e.title || !e.date) { result.skipped.push('An event was missing a date'); continue; }
      const start = new Date(`${String(e.date)}T${str(e.startTime, '09:00')}:00`);
      const end = new Date(start.getTime() + (Number(e.duration) || 60) * 60_000);
      const parsed = eventSchema.safeParse({
        id: uid('event'), title: String(e.title), description: str(e.description),
        start: start.toISOString(), end: end.toISOString(), subjectId: null,
        category: str(e.category, 'Personal'), color: 'var(--accent)', reminderMin: Number(e.reminder) || 0,
        recurrence: ['daily', 'weekly', 'monthly'].includes(String(e.recurrence)) ? String(e.recurrence) : 'none',
        allDay: e.allDay === true, deletedAt: null, createdAt: now, updatedAt: now,
      });
      if (parsed.success) await db.events.put(parsed.data);
      else result.skipped.push('An event was invalid');
    }
  });

  result.ok = true;
  return result;
}

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}
