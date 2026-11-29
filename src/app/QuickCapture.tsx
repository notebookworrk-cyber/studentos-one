import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Field, Input, Modal, Tabs, Textarea } from '../design/primitives';
import { db } from '../data/db';
import { taskSchema, noteSchema } from '../data/schema';
import { uid } from '../lib/id';
import { todayISO } from '../lib/date';
import { useUI } from '../state/ui';
import { toast } from '../state/toasts';

type CaptureMode = 'task' | 'note' | 'idea';

export function QuickCapture() {
  const open = useUI((state) => state.quickCaptureOpen);
  const setOpen = useUI((state) => state.setQuickCaptureOpen);
  const navigate = useNavigate();
  const [mode, setMode] = useState<CaptureMode>('task');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [date, setDate] = useState(todayISO());

  useEffect(() => {
    if (open) { setTitle(''); setBody(''); setMode('task'); setDate(todayISO()); }
  }, [open]);

  if (!open) return null;

  const save = async () => {
    const value = title.trim();
    if (!value) { toast('Add a title first', 'warning'); return; }
    const now = new Date().toISOString();
    if (mode === 'task') {
      const task = taskSchema.parse({
        id: uid('task'), title: value, description: body.trim(), subjectId: null,
        priority: 'medium', dueDate: date || null, dueTime: null, durationMin: 30,
        status: 'todo', tags: [], recurrence: 'none', completedAt: null,
        archived: false, deletedAt: null, goalId: null, createdAt: now, updatedAt: now,
      });
      await db.tasks.add(task);
      toast('Task captured', 'success');
      navigate('/planner');
    } else {
      const note = noteSchema.parse({
        id: uid('note'), title: value, content: `<p>${body.trim().replace(/[<>&]/g, '')}</p>`,
        plainText: body.trim(), subjectId: null, chapterId: null, folderId: null,
        tags: mode === 'idea' ? ['idea'] : [], favorite: false, pinned: false,
        template: mode === 'idea' ? 'idea' : 'personal', archived: false, deletedAt: null,
        createdAt: now, updatedAt: now,
      });
      await db.notes.add(note);
      toast(mode === 'idea' ? 'Idea saved' : 'Note created', 'success');
      navigate('/notes');
    }
    setOpen(false);
  };

  return (
    <Modal title="Quick capture" onClose={() => setOpen(false)} footer={
      <>
        <Button variant="primary" icon="check" onClick={() => void save()}>Save</Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </>
    }>
      <Tabs
        label="Capture type"
        value={mode}
        onChange={setMode}
        items={[
          { id: 'task', label: 'Task' },
          { id: 'note', label: 'Note' },
          { id: 'idea', label: 'Idea' },
        ]}
      />
      <div className="u-col u-gap-4 u-mt-6">
        <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={mode === 'task' ? 'What needs doing?' : 'Give it a name'} autoFocus /></Field>
        {mode === 'task' ? (
          <Field label="Due date"><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        ) : null}
        <Field label={mode === 'task' ? 'Details' : 'Content'}><Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Optional details…" /></Field>
      </div>
    </Modal>
  );
}
