import Dexie, { type EntityTable } from 'dexie';
import type {
  Profile, Preferences, Subject, Chapter, Topic, Resource, Note, NoteFolder, Task,
  CalendarEvent, TimetableEntry, Assignment, FocusSession, Deck, Flashcard, Review,
  Goal, Habit, HabitLog, Conversation, Message, Attachment, ProgressRecord, Meta,
} from './schema';

export class StudentOSDatabase extends Dexie {
  profiles!: EntityTable<Profile, 'id'>;
  preferences!: EntityTable<Preferences, 'id'>;
  subjects!: EntityTable<Subject, 'id'>;
  chapters!: EntityTable<Chapter, 'id'>;
  topics!: EntityTable<Topic, 'id'>;
  resources!: EntityTable<Resource, 'id'>;
  notes!: EntityTable<Note, 'id'>;
  folders!: EntityTable<NoteFolder, 'id'>;
  tasks!: EntityTable<Task, 'id'>;
  events!: EntityTable<CalendarEvent, 'id'>;
  timetable!: EntityTable<TimetableEntry, 'id'>;
  assignments!: EntityTable<Assignment, 'id'>;
  sessions!: EntityTable<FocusSession, 'id'>;
  decks!: EntityTable<Deck, 'id'>;
  cards!: EntityTable<Flashcard, 'id'>;
  reviews!: EntityTable<Review, 'id'>;
  goals!: EntityTable<Goal, 'id'>;
  habits!: EntityTable<Habit, 'id'>;
  habitLogs!: EntityTable<HabitLog, 'id'>;
  conversations!: EntityTable<Conversation, 'id'>;
  messages!: EntityTable<Message, 'id'>;
  attachments!: EntityTable<Attachment, 'id'>;
  progress!: EntityTable<ProgressRecord, 'id'>;
  meta!: EntityTable<Meta, 'key'>;

  constructor() {
    super('studentos-one');
    this.version(1).stores({
      profiles: 'id, updatedAt',
      preferences: 'id',
      subjects: 'id, name, updatedAt',
      chapters: 'id, subjectId, order',
      topics: 'id, subjectId, chapterId, status, order',
      resources: 'id, subjectId, chapterId, type, createdAt',
      notes: 'id, subjectId, chapterId, folderId, updatedAt, deletedAt, *tags',
      folders: 'id, parentId, order',
      tasks: 'id, subjectId, dueDate, status, deletedAt, goalId, updatedAt',
      events: 'id, start, subjectId, deletedAt',
      timetable: 'id, dayOfWeek, subjectId',
      assignments: 'id, subjectId, dueDate, status, deletedAt',
      sessions: 'id, startedAt, status, subjectId, taskId',
      decks: 'id, subjectId, chapterId',
      cards: 'id, deckId, subjectId, chapterId, deletedAt, *tags',
      reviews: 'id, cardId, deckId, reviewedAt, nextReviewAt',
      goals: 'id, status, deadline',
      habits: 'id, archived',
      habitLogs: 'id, habitId, date, [habitId+date]',
      conversations: 'id, updatedAt',
      messages: 'id, conversationId, createdAt',
      attachments: 'id, subjectId, noteId, createdAt',
      progress: 'id, date',
      meta: 'key',
    });
  }
}

export const db = new StudentOSDatabase();

export const SCHEMA_VERSION = 1;
