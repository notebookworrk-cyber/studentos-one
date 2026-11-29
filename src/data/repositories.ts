import type { ZodType } from 'zod';
import { db } from './db';
import {
  schemas, type Preferences, type Note, type Task, type CalendarEvent,
  type Flashcard, type Message, type ProgressRecord,
} from './schema';

// Dexie's EntityTable variance makes the generic table type awkward; repositories
// are validated at the schema boundary, so the table itself is intentionally opaque.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyTable = any;

export function makeRepo<T extends { id: string }>(table: AnyTable, schema: ZodType<T>) {
  const get = async (id: string): Promise<T | undefined> => {
    const row = await table.get(id);
    return row ? schema.parse(row) : undefined;
  };
  return {
    table,
    get,
    async all(): Promise<T[]> {
      const rows = await table.toArray();
      return rows.map((row: T) => schema.parse(row));
    },
    async add(input: T): Promise<T> {
      const value = schema.parse(input);
      await table.add(value);
      return value;
    },
    async put(input: T): Promise<T> {
      const value = schema.parse(input);
      await table.put(value);
      return value;
    },
    async update(id: string, changes: Partial<T>): Promise<T | undefined> {
      await table.update(id, changes);
      return get(id);
    },
    async remove(id: string): Promise<void> {
      await table.delete(id);
    },
    async bulkAdd(items: T[]): Promise<T[]> {
      const values = items.map((item) => schema.parse(item));
      await table.bulkAdd(values);
      return values;
    },
    async clear(): Promise<void> {
      await table.clear();
    },
  };
}

export const repos = {
  profiles: makeRepo(db.profiles, schemas.profiles),
  preferences: makeRepo<Preferences>(db.preferences, schemas.preferences),
  subjects: makeRepo(db.subjects, schemas.subjects),
  chapters: makeRepo(db.chapters, schemas.chapters),
  topics: makeRepo(db.topics, schemas.topics),
  resources: makeRepo(db.resources, schemas.resources),
  notes: makeRepo(db.notes, schemas.notes),
  folders: makeRepo(db.folders, schemas.folders),
  tasks: makeRepo(db.tasks, schemas.tasks),
  events: makeRepo(db.events, schemas.events),
  timetable: makeRepo(db.timetable, schemas.timetable),
  assignments: makeRepo(db.assignments, schemas.assignments),
  sessions: makeRepo(db.sessions, schemas.sessions),
  decks: makeRepo(db.decks, schemas.decks),
  cards: makeRepo(db.cards, schemas.cards),
  reviews: makeRepo(db.reviews, schemas.reviews),
  goals: makeRepo(db.goals, schemas.goals),
  habits: makeRepo(db.habits, schemas.habits),
  habitLogs: makeRepo(db.habitLogs, schemas.habitLogs),
  conversations: makeRepo(db.conversations, schemas.conversations),
  messages: makeRepo(db.messages, schemas.messages),
  attachments: makeRepo(db.attachments, schemas.attachments),
  progress: makeRepo(db.progress, schemas.progress),
};

export async function getPreference(id: 'default'): Promise<Preferences | undefined> {
  return db.preferences.get(id);
}

export async function setPreferences(value: Preferences): Promise<void> {
  await db.preferences.put(value);
}

export async function activeTasks(): Promise<Task[]> {
  const rows = await db.tasks.toArray();
  return rows.filter((row) => !row.deletedAt && !row.archived && row.status !== 'completed').map((row) => schemas.tasks.parse(row));
}

export async function tasksForDate(date: string): Promise<Task[]> {
  const rows = await db.tasks.where('dueDate').equals(date).toArray();
  return rows.filter((row) => !row.deletedAt && !row.archived).map((row) => schemas.tasks.parse(row));
}

export async function eventsBetween(startISO: string, endISO: string): Promise<CalendarEvent[]> {
  const rows = await db.events.where('start').between(startISO, endISO, true, true).toArray();
  return rows.filter((row) => !row.deletedAt).map((row) => schemas.events.parse(row));
}

export async function notesForSubject(subjectId: string): Promise<Note[]> {
  const rows = await db.notes.where('subjectId').equals(subjectId).toArray();
  return rows.filter((row) => !row.deletedAt).map((row) => schemas.notes.parse(row));
}

export async function dueCards(now = Date.now()): Promise<Flashcard[]> {
  const nowISO = new Date(now).toISOString();
  const dueReviews = await db.reviews.where('nextReviewAt').belowOrEqual(nowISO).toArray();
  const cardIds = new Set(dueReviews.map((review) => review.cardId));
  const cards = await db.cards.toArray();
  return cards.filter((card) => !card.deletedAt && cardIds.has(card.id)).map((card) => schemas.cards.parse(card));
}

export async function progressForRange(fromDate: string, toDate: string): Promise<ProgressRecord[]> {
  const rows = await db.progress.where('date').between(fromDate, toDate, true, true).toArray();
  return rows.map((row) => schemas.progress.parse(row));
}

export async function messagesForConversation(conversationId: string): Promise<Message[]> {
  const rows = await db.messages.where('conversationId').equals(conversationId).toArray();
  return rows.map((row) => schemas.messages.parse(row));
}

export type Repo<T extends { id: string }> = ReturnType<typeof makeRepo<T>>;
