import { z } from 'zod';

const id = z.string().min(1);
const iso = z.string().min(1);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const tags = z.array(z.string());

export const profileSchema = z.object({
  id: id,
  name: z.string().min(1),
  academicLevel: z.string(),
  school: z.string(),
  avatarColor: z.string(),
  onboardingComplete: z.boolean(),
  createdAt: iso,
  updatedAt: iso,
});

export const preferencesSchema = z.object({
  id: z.literal('default'),
  theme: z.enum(['dark', 'light', 'system']),
  accent: z.string(),
  reduceMotion: z.boolean(),
  compact: z.boolean(),
  notifications: z.boolean(),
  focusMinutes: z.number().int().positive(),
  shortBreakMinutes: z.number().int().positive(),
  longBreakMinutes: z.number().int().positive(),
  sessionsBeforeLongBreak: z.number().int().positive(),
  autoStartBreaks: z.boolean(),
  dailyGoalMinutes: z.number().int().nonnegative(),
});

export const subjectSchema = z.object({
  id, name: z.string().min(1), color: z.string(), icon: z.string(),
  level: z.string(), year: z.string(), description: z.string(), teacher: z.string(),
  archived: z.boolean(), createdAt: iso, updatedAt: iso,
});

export const chapterSchema = z.object({
  id, subjectId: id, title: z.string().min(1), description: z.string(),
  order: z.number(), deadline: date.nullable(), createdAt: iso, updatedAt: iso,
});

export const topicStatus = z.enum(['not-started', 'learning', 'needs-practice', 'needs-revision', 'completed']);
export const topicSchema = z.object({
  id, subjectId: id, chapterId: id, title: z.string().min(1), description: z.string(),
  status: topicStatus, order: z.number(), createdAt: iso, updatedAt: iso,
});

export const resourceSchema = z.object({
  id, subjectId: id, chapterId: id.nullable(), title: z.string().min(1),
  type: z.enum(['pdf', 'image', 'document', 'link', 'practice', 'other']),
  url: z.string(), attachmentId: id.nullable(), createdAt: iso,
});

export const noteSchema = z.object({
  id, title: z.string(), content: z.string(), plainText: z.string(),
  subjectId: id.nullable(), chapterId: id.nullable(), folderId: id.nullable(),
  tags, favorite: z.boolean(), pinned: z.boolean(), template: z.string(),
  archived: z.boolean(), deletedAt: iso.nullable(), createdAt: iso, updatedAt: iso,
});

export const noteFolderSchema = z.object({
  id, name: z.string().min(1), parentId: id.nullable(), color: z.string(), order: z.number(),
});

export const taskSchema = z.object({
  id, title: z.string().min(1), description: z.string(),
  subjectId: id.nullable(), priority: z.enum(['low', 'medium', 'high']),
  dueDate: date.nullable(), dueTime: z.string().nullable(), durationMin: z.number().nonnegative(),
  status: z.enum(['todo', 'in-progress', 'completed']), tags,
  recurrence: z.enum(['none', 'daily', 'weekly', 'monthly']), completedAt: iso.nullable(),
  archived: z.boolean(), deletedAt: iso.nullable(), goalId: id.nullable(),
  createdAt: iso, updatedAt: iso,
});

export const eventSchema = z.object({
  id, title: z.string().min(1), description: z.string(), start: iso, end: iso,
  subjectId: id.nullable(), category: z.string(), color: z.string(),
  reminderMin: z.number().nonnegative(), recurrence: z.enum(['none', 'daily', 'weekly', 'monthly']),
  allDay: z.boolean(), deletedAt: iso.nullable(), createdAt: iso, updatedAt: iso,
});

export const timetableEntrySchema = z.object({
  id, title: z.string().min(1), subjectId: id.nullable(), dayOfWeek: z.number().int().min(0).max(6),
  startTime: z.string(), endTime: z.string(), location: z.string(), color: z.string(),
});

export const assignmentSchema = z.object({
  id, title: z.string().min(1), description: z.string(), subjectId: id.nullable(),
  dueDate: date, progress: z.number().min(0).max(100), priority: z.enum(['low', 'medium', 'high']),
  status: z.enum(['todo', 'in-progress', 'completed']), deletedAt: iso.nullable(), createdAt: iso, updatedAt: iso,
});

export const focusSessionSchema = z.object({
  id, mode: z.enum(['pomodoro', 'deep-work', 'short-break', 'long-break', 'custom']),
  startedAt: iso, endedAt: iso.nullable(), plannedSec: z.number().nonnegative(),
  actualSec: z.number().nonnegative(), status: z.enum(['completed', 'interrupted', 'abandoned', 'running']),
  subjectId: id.nullable(), taskId: id.nullable(), rating: z.number().int().min(1).max(5).nullable(), note: z.string(),
});

export const deckSchema = z.object({
  id, name: z.string().min(1), subjectId: id.nullable(), chapterId: id.nullable(),
  description: z.string(), suspended: z.boolean(), createdAt: iso, updatedAt: iso,
});

export const flashcardSchema = z.object({
  id, deckId: id, subjectId: id.nullable(), chapterId: id.nullable(),
  front: z.string().min(1), back: z.string().min(1), imageUrl: z.string().nullable(),
  tags, difficulty: z.number().min(0).max(1), bookmarked: z.boolean(),
  deletedAt: iso.nullable(), createdAt: iso, updatedAt: iso,
});

export const reviewSchema = z.object({
  id, cardId: id, deckId: id, reviewedAt: iso, rating: z.number().int().min(1).max(4),
  intervalDays: z.number().nonnegative(), ease: z.number().nonnegative(),
  repetitions: z.number().int().nonnegative(), nextReviewAt: iso, previousNextReviewAt: iso.nullable(),
});

export const goalSchema = z.object({
  id, title: z.string().min(1), description: z.string(), target: z.number().nonnegative(),
  deadline: date.nullable(), status: z.enum(['active', 'completed', 'archived']),
  createdAt: iso, updatedAt: iso,
});

export const habitSchema = z.object({
  id, title: z.string().min(1), description: z.string(), color: z.string(),
  frequency: z.enum(['daily', 'weekly', 'custom']), targetPerWeek: z.number().int().nonnegative(),
  createdAt: iso, archived: z.boolean(),
});

export const habitLogSchema = z.object({ id, habitId: id, date, completed: z.boolean() });

export const conversationSchema = z.object({
  id, title: z.string(), createdAt: iso, updatedAt: iso,
});

export const messageSchema = z.object({
  id, conversationId: id, role: z.enum(['user', 'assistant', 'system']), content: z.string(),
  context: z.string(), createdAt: iso,
});

export const attachmentSchema = z.object({
  id, name: z.string(), mime: z.string(), size: z.number().nonnegative(), blob: z.instanceof(Blob),
  subjectId: id.nullable(), noteId: id.nullable(), createdAt: iso,
});

export const progressRecordSchema = z.object({
  id, date, studyMinutes: z.number().nonnegative(), focusMinutes: z.number().nonnegative(),
  tasksCompleted: z.number().int().nonnegative(), topicsCompleted: z.number().int().nonnegative(),
  reviewsCompleted: z.number().int().nonnegative(), snapshot: z.string(),
});

export const metaSchema = z.object({ key: z.string(), value: z.string() });

export type Profile = z.infer<typeof profileSchema>;
export type Preferences = z.infer<typeof preferencesSchema>;
export type Subject = z.infer<typeof subjectSchema>;
export type Chapter = z.infer<typeof chapterSchema>;
export type Topic = z.infer<typeof topicSchema>;
export type TopicStatus = z.infer<typeof topicStatus>;
export type Resource = z.infer<typeof resourceSchema>;
export type Note = z.infer<typeof noteSchema>;
export type NoteFolder = z.infer<typeof noteFolderSchema>;
export type Task = z.infer<typeof taskSchema>;
export type CalendarEvent = z.infer<typeof eventSchema>;
export type TimetableEntry = z.infer<typeof timetableEntrySchema>;
export type Assignment = z.infer<typeof assignmentSchema>;
export type FocusSession = z.infer<typeof focusSessionSchema>;
export type Deck = z.infer<typeof deckSchema>;
export type Flashcard = z.infer<typeof flashcardSchema>;
export type Review = z.infer<typeof reviewSchema>;
export type Goal = z.infer<typeof goalSchema>;
export type Habit = z.infer<typeof habitSchema>;
export type HabitLog = z.infer<typeof habitLogSchema>;
export type Conversation = z.infer<typeof conversationSchema>;
export type Message = z.infer<typeof messageSchema>;
export type Attachment = z.infer<typeof attachmentSchema>;
export type ProgressRecord = z.infer<typeof progressRecordSchema>;
export type Meta = z.infer<typeof metaSchema>;

export const schemas = {
  profiles: profileSchema,
  preferences: preferencesSchema,
  subjects: subjectSchema,
  chapters: chapterSchema,
  topics: topicSchema,
  resources: resourceSchema,
  notes: noteSchema,
  folders: noteFolderSchema,
  tasks: taskSchema,
  events: eventSchema,
  timetable: timetableEntrySchema,
  assignments: assignmentSchema,
  sessions: focusSessionSchema,
  decks: deckSchema,
  cards: flashcardSchema,
  reviews: reviewSchema,
  goals: goalSchema,
  habits: habitSchema,
  habitLogs: habitLogSchema,
  conversations: conversationSchema,
  messages: messageSchema,
  attachments: attachmentSchema,
  progress: progressRecordSchema,
  meta: metaSchema,
} as const;
