import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { taskSchema, eventSchema, timetableEntrySchema, type Task, type CalendarEvent } from '../../data/schema';
import { uid } from '../../lib/id';
import { addDays, formatLongDate, formatMonth, fromDateKey, startOfWeek, todayISO } from '../../lib/date';
import { Badge, Button, Card, EmptyState, Field, IconButton, Input, Modal, Select, Tabs, Textarea } from '../../design/primitives';
import { Icon } from '../../design/Icon';
import { toast } from '../../state/toasts';
import './planner.css';

type View = 'day' | 'week' | 'month' | 'agenda' | 'timetable';

const CATEGORY_COLORS = ['var(--event-terracotta)', 'var(--event-lavender)', 'var(--event-burgundy)', 'var(--event-sage)', 'var(--event-teal)', 'var(--event-gold)'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Planner() {
  const tasks = useLiveQuery(() => db.tasks.toArray(), []);
  const events = useLiveQuery(() => db.events.toArray(), []);
  const timetable = useLiveQuery(() => db.timetable.toArray(), []);
  const subjects = useLiveQuery(() => db.subjects.toArray(), []);
  const [view, setView] = useState<View>('day');
  const [date, setDate] = useState(todayISO());
  const [dialog, setDialog] = useState<'task' | 'event' | 'timetable' | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [itemDate, setItemDate] = useState(todayISO());
  const [time, setTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [duration, setDuration] = useState(60);
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [subjectId, setSubjectId] = useState('');
  const [category, setCategory] = useState('Study');
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const liveTasks = useMemo(() => (tasks ?? []).filter((t) => !t.deletedAt && !t.archived).map((t) => taskSchema.parse(t)), [tasks]);
  const liveEvents = useMemo(() => (events ?? []).filter((e) => !e.deletedAt).map((e) => eventSchema.parse(e)), [events]);

  const tasksOn = (key: string) => liveTasks.filter((t) => t.dueDate === key).sort((a, b) => (a.dueTime ?? '99:99').localeCompare(b.dueTime ?? '99:99'));
  const eventsOn = (key: string) => liveEvents.filter((e) => e.start.startsWith(key)).sort((a, b) => a.start.localeCompare(b.start));

  const openDialog = (kind: 'task' | 'event' | 'timetable') => {
    setTitle(''); setDescription(''); setItemDate(date); setDialog(kind);
  };

  const save = async () => {
    if (!title.trim()) { toast('Give it a title', 'warning'); return; }
    const now = new Date().toISOString();
    if (dialog === 'task') {
      await db.tasks.add(taskSchema.parse({
        id: uid('task'), title: title.trim(), description: description.trim(),
        subjectId: subjectId || null, priority, dueDate: itemDate, dueTime: time, durationMin: duration,
        status: 'todo', tags: [], recurrence: 'none', completedAt: null, archived: false,
        deletedAt: null, goalId: null, createdAt: now, updatedAt: now,
      }));
      toast('Task added', 'success');
    } else if (dialog === 'event') {
      await db.events.add(eventSchema.parse({
        id: uid('event'), title: title.trim(), description: description.trim(),
        start: `${itemDate}T${time}:00`, end: `${itemDate}T${endTime}:00`,
        subjectId: subjectId || null, category, color: CATEGORY_COLORS[liveEvents.length % CATEGORY_COLORS.length]!,
        reminderMin: 0, recurrence: 'none', allDay: false, deletedAt: null, createdAt: now, updatedAt: now,
      }));
      toast('Event added', 'success');
    } else if (dialog === 'timetable') {
      await db.timetable.add(timetableEntrySchema.parse({
        id: uid('tt'), title: title.trim(), subjectId: subjectId || null, dayOfWeek,
        startTime: time, endTime, location: description.trim(), color: CATEGORY_COLORS[dayOfWeek % CATEGORY_COLORS.length]!,
      }));
      toast('Timetable entry added', 'success');
    }
    setDialog(null);
  };

  const toggleTask = async (task: Task) => {
    const status = task.status === 'completed' ? 'todo' : 'completed';
    await db.tasks.update(task.id, { status, completedAt: status === 'completed' ? nowISO() : null, updatedAt: nowISO() });
  };

  const weekStart = startOfWeek(date);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const monthDate = fromDateKey(date);
  const monthStart = `${monthDate.getFullYear()}-${String(monthDate.getMonth() + 1).padStart(2, '0')}-01`;
  const monthDays = Array.from({ length: new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate() }, (_, i) => `${monthStart.slice(0, 8)}${String(i + 1).padStart(2, '0')}`);

  const timelineItems = useMemo(() => {
    const items: { time: string; kind: 'task' | 'event'; item: Task | CalendarEvent }[] = [
      ...tasksOn(date).filter((t) => !!t.dueTime).map((t) => ({ time: t.dueTime!, kind: 'task' as const, item: t })),
      ...eventsOn(date).map((e) => ({ time: e.start.slice(11, 16), kind: 'event' as const, item: e })),
    ];
    return items.sort((a, b) => a.time.localeCompare(b.time));
  }, [tasks, events, date]);

  const renderDay = () => (
    <Card>
      <div className="planner-day-head">
        <IconButton label="Previous day" icon="chevronLeft" onClick={() => setDate(addDays(date, -1))} />
        <div className="u-center u-grow">
          <span className="u-caption">{formatLongDate(date)}</span>
          <h2 className="planner-day-title">{fromDateKey(date).getDate()}</h2>
        </div>
        <IconButton label="Next day" icon="chevronRight" onClick={() => setDate(addDays(date, 1))} />
      </div>

      <div className="planner-timeline">
        {timelineItems.length === 0 ? <EmptyState icon="planner" title="Nothing scheduled" description="Add a task or event for this day." /> : timelineItems.map((entry, i) => {
          const gap = i === 0 ? 0 : hourGap(timelineItems[i - 1]!.time, entry.time);
          const gapKey = `${date}-${i}`;
          return (
            <div key={`${entry.kind}-${entry.item.id}`}>
              {gap >= 2 ? (
                <button className="planner-empty" onClick={() => setExpanded((state) => ({ ...state, [gapKey]: !state[gapKey] }))}>
                  <Icon name="minus" size={14} />
                  {expanded[gapKey] ? `${gap} empty hours` : `${gap} empty hours hidden`}
                  <span>{expanded[gapKey] ? 'Collapse' : 'Expand'}</span>
                </button>
              ) : null}
              <div className={`planner-entry planner-entry--${entry.kind}`}>
                <span className="planner-entry__time u-mono">{entry.time}</span>
                <span className="planner-entry__line" />
                <div className="u-col u-gap-1 u-grow">
                  <strong>{entry.item.title}</strong>
                  <span className="u-caption">
                    {entry.kind === 'task' ? `${(entry.item as Task).durationMin} min` : `${(entry.item as CalendarEvent).category} · ${(entry.item as CalendarEvent).start.slice(11, 16)}–${(entry.item as CalendarEvent).end.slice(11, 16)}`}
                  </span>
                </div>
                {entry.kind === 'task' ? (
                  <input type="checkbox" checked={(entry.item as Task).status === 'completed'} onChange={() => void toggleTask(entry.item as Task)} aria-label={`Complete ${entry.item.title}`} />
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      <div className="u-row u-gap-2 u-mt-4">
        <Button variant="ghost" icon="plus" onClick={() => openDialog('task')}>Add task</Button>
        <Button variant="ghost" icon="plus" onClick={() => openDialog('event')}>Add event</Button>
      </div>
    </Card>
  );

  const renderWeek = () => (
    <div className="planner-week">
      {weekDays.map((day) => {
        const count = tasksOn(day).length + eventsOn(day).length;
        const isToday = day === todayISO();
        return (
          <button key={day} className={`planner-day-card ${isToday ? 'is-today' : ''}`} onClick={() => { setDate(day); setView('day'); }}>
            <span className="planner-day-card__label">{DAYS[fromDateKey(day).getDay()]}</span>
            <strong className="planner-day-card__num">{fromDateKey(day).getDate()}</strong>
            <span className="planner-day-card__meta">{count} {count === 1 ? 'item' : 'items'}</span>
            <div className="planner-day-card__dots">
              {eventsOn(day).slice(0, 4).map((event) => <span key={event.id} style={{ background: event.color }} />)}
            </div>
          </button>
        );
      })}
    </div>
  );

  const renderMonth = () => (
    <Card>
      <div className="u-row-between u-mb-4">
        <IconButton label="Previous month" icon="chevronLeft" onClick={() => { const d = fromDateKey(date); d.setMonth(d.getMonth() - 1); setDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`); }} />
        <strong>{formatMonth(date)}</strong>
        <IconButton label="Next month" icon="chevronRight" onClick={() => { const d = fromDateKey(date); d.setMonth(d.getMonth() + 1); setDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`); }} />
      </div>
      <div className="planner-month">
        {DAYS.map((day) => <span key={day} className="planner-month__head">{day}</span>)}
        {Array.from({ length: fromDateKey(monthStart).getDay() }, (_, i) => <span key={`blank-${i}`} />)}
        {monthDays.map((day) => {
          const count = tasksOn(day).length + eventsOn(day).length;
          return (
            <button key={day} className={`planner-month__cell ${day === todayISO() ? 'is-today' : ''}`} onClick={() => { setDate(day); setView('day'); }}>
              <span>{Number(day.slice(-2))}</span>
              {count > 0 ? <i /> : null}
            </button>
          );
        })}
      </div>
    </Card>
  );

  const renderAgenda = () => {
    const dates = Array.from(new Set([...liveTasks.filter((t) => t.dueDate).map((t) => t.dueDate!), ...liveEvents.map((e) => e.start.slice(0, 10))])).sort().slice(0, 30);
    if (dates.length === 0) return <Card><EmptyState icon="calendar" title="Your agenda is clear" /></Card>;
    return (
      <div className="u-col u-gap-3">
        {dates.map((day) => (
          <Card key={day}>
            <strong>{formatLongDate(day)}</strong>
            <div className="u-col u-gap-2 u-mt-3">
              {tasksOn(day).map((task) => (
                <div key={task.id} className="u-row-between planner-agenda-row">
                  <span><Icon name="check" size={14} /> {task.title}</span>
                  <Badge tone={task.priority === 'high' ? 'danger' : 'neutral'}>{task.dueTime ?? 'Any time'}</Badge>
                </div>
              ))}
              {eventsOn(day).map((event) => (
                <div key={event.id} className="u-row-between planner-agenda-row">
                  <span><Icon name="calendar" size={14} /> {event.title}</span>
                  <span className="u-caption">{event.start.slice(11, 16)}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const renderTimetable = () => (
    <Card>
      <div className="u-row-between u-mb-4"><h2 className="card__title">Weekly timetable</h2><Button variant="ghost" icon="plus" onClick={() => openDialog('timetable')}>Add entry</Button></div>
      <div className="planner-timetable">
        {Array.from({ length: 7 }, (_, i) => (i + 1) % 7).map((dayIndex) => (
          <div key={dayIndex} className="planner-timetable__day">
            <strong>{DAYS[dayIndex]}</strong>
            {(timetable ?? []).filter((entry) => entry.dayOfWeek === dayIndex).sort((a, b) => a.startTime.localeCompare(b.startTime)).map((entry) => (
              <div key={entry.id} className="planner-timetable__entry" style={{ borderLeftColor: entry.color }}>
                <strong className="u-truncate">{entry.title}</strong>
                <span className="u-caption">{entry.startTime}–{entry.endTime}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Card>
  );

  return (
    <div className="page page--pad">
      <div className="page__header">
        <div>
          <h1 className="page__title">Smart Planner</h1>
          <p className="page__subtitle">Calendar, timetable, tasks and deadlines in one place.</p>
        </div>
        <Button variant="primary" icon="plus" onClick={() => openDialog('task')}>New task</Button>
      </div>
      <Tabs
        label="Planner view"
        value={view}
        onChange={setView}
        items={[
          { id: 'day', label: 'Day' }, { id: 'week', label: 'Week' }, { id: 'month', label: 'Month' },
          { id: 'agenda', label: 'Agenda' }, { id: 'timetable', label: 'Timetable' },
        ]}
      />
      <div className="u-mt-5">
        {view === 'day' ? renderDay() : null}
        {view === 'week' ? renderWeek() : null}
        {view === 'month' ? renderMonth() : null}
        {view === 'agenda' ? renderAgenda() : null}
        {view === 'timetable' ? renderTimetable() : null}
      </div>

      {dialog ? (
        <Modal
          title={dialog === 'task' ? 'New task' : dialog === 'event' ? 'New event' : 'Timetable entry'}
          onClose={() => setDialog(null)}
          footer={<><Button variant="primary" icon="check" onClick={() => void save()}>Save</Button><Button variant="ghost" onClick={() => setDialog(null)}>Cancel</Button></>}
        >
          <div className="u-col u-gap-4">
            <Field label="Title"><Input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus /></Field>
            <Field label="Description" hint="Optional"><Textarea value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
            {dialog !== 'timetable' ? (
              <Field label="Date"><Input type="date" value={itemDate} onChange={(e) => setItemDate(e.target.value)} /></Field>
            ) : (
              <Field label="Day of week"><Select value={dayOfWeek} onChange={(e) => setDayOfWeek(Number(e.target.value))}>{DAYS.map((day, i) => <option key={day} value={i}>{day}</option>)}</Select></Field>
            )}
            <div className="grid grid--2">
              <Field label="Start time"><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
              <Field label={dialog === 'task' ? 'Duration (min)' : 'End time'}>
                {dialog === 'task'
                  ? <Input type="number" min={5} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
                  : <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />}
              </Field>
            </div>
            <div className="grid grid--2">
              <Field label="Subject">
                <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                  <option value="">None</option>
                  {(subjects ?? []).map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
                </Select>
              </Field>
              {dialog === 'task' ? (
                <Field label="Priority"><Select value={priority} onChange={(e) => setPriority(e.target.value as Task['priority'])}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></Select></Field>
              ) : (
                <Field label="Category"><Input value={category} onChange={(e) => setCategory(e.target.value)} /></Field>
              )}
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

function nowISO(): string { return new Date().toISOString(); }

function hourGap(a: string, b: string): number {
  const [ah, am] = a.split(':').map(Number);
  const [bh, bm] = b.split(':').map(Number);
  return Math.max(0, ((bh ?? 0) + (bm ?? 0) / 60) - ((ah ?? 0) + (am ?? 0) / 60));
}
