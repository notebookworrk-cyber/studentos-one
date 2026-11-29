# Database Schema

Database: IndexedDB `studentos-one`, version 1 (Dexie).

All records use string IDs (`crypto.randomUUID()`-based), ISO timestamps and Zod validation on read/write. Deletable records use `deletedAt` rather than hard deletion.

| Store | Primary/indexes | Purpose |
|---|---|---|
| `profiles` | `id, updatedAt` | One local student profile |
| `preferences` | `id` | Theme, accent, motion, focus durations, notifications |
| `subjects` | `id, name, updatedAt` | Academic subjects |
| `chapters` | `id, subjectId, order` | Chapters within subjects |
| `topics` | `id, subjectId, chapterId, status, order` | Topics with learning status |
| `resources` | `id, subjectId, chapterId, type, createdAt` | Study material metadata |
| `notes` | `id, subjectId, chapterId, folderId, updatedAt, deletedAt, *tags` | Rich-text notes |
| `folders` | `id, parentId, order` | Note folders |
| `tasks` | `id, subjectId, dueDate, status, deletedAt, goalId, updatedAt` | Tasks |
| `events` | `id, start, subjectId, deletedAt` | Calendar events |
| `timetable` | `id, dayOfWeek, subjectId` | Recurring weekly timetable |
| `assignments` | `id, subjectId, dueDate, status, deletedAt` | Assignment tracking |
| `sessions` | `id, startedAt, status, subjectId, taskId` | Focus sessions with statuses |
| `decks` / `cards` / `reviews` | deck/subject/chapter, `nextReviewAt` | Reserved for spaced repetition |
| `goals` / `habits` / `habitLogs` | status, deadline, `[habitId+date]` | Reserved for goals and habits |
| `conversations` / `messages` | `updatedAt`, `conversationId` | AI history |
| `attachments` | `id, subjectId, noteId, createdAt` | File blobs |
| `progress` | `id, date` | Daily snapshots |
| `meta` | `key` | Layout and internal key-value state |

## Migration and safety

- `bootstrap()` creates the profile and preferences once; it never overwrites existing records.
- Legacy StudentOS 3.5.0 backups are validated, previewed, then imported inside a single transaction with fresh IDs.
- Exports serialize all stores into a versioned JSON envelope. Pairing credentials and secrets are not stored in the browser at all.
- Destructive operations use soft deletion for user records. Permanent note deletion is explicit.
