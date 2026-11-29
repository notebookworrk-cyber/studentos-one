import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { db } from '../../data/db';
import { taskSchema, noteSchema } from '../../data/schema';
import { DEFAULT_HOME_LAYOUT, getHomeLayout, setHomeLayout } from '../../data/widgets';
import { useProfile } from '../../state/profile';
import { useUI } from '../../state/ui';
import { Button, Card, EmptyState, IconButton, ProgressBar } from '../../design/primitives';
import { Icon } from '../../design/Icon';
import { addDays, clock12, formatLongDate, greeting, minutesToLabel, todayISO } from '../../lib/date';
import './home.css';

export function Home() {
  const navigate = useNavigate();
  const profile = useProfile((state) => state.profile);
  const compact = useUI((state) => state.compact);
  const setQuickCapture = useUI((state) => state.setQuickCaptureOpen);
  const [customizing, setCustomizing] = useState(false);

  const layout = useLiveQuery(() => getHomeLayout(), [], DEFAULT_HOME_LAYOUT);
  const tasks = useLiveQuery(() => db.tasks.toArray(), []);
  const events = useLiveQuery(() => db.events.toArray(), []);
  const notes = useLiveQuery(() => db.notes.toArray(), []);
  const sessions = useLiveQuery(() => db.sessions.toArray(), []);
  const today = todayISO();

  const data = useMemo(() => {
    const liveTasks = (tasks ?? []).filter((t) => !t.deletedAt && !t.archived).map((t) => taskSchema.parse(t));
    const todayTasks = liveTasks.filter((t) => t.dueDate === today);
    const upcoming = liveTasks
      .filter((t) => !!t.dueDate && t.dueDate > today && t.dueDate <= addDays(today, 7))
      .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''));
    const overdue = liveTasks.filter((t) => !!t.dueDate && t.dueDate < today && t.status !== 'completed');
    const next = [...todayTasks.filter((t) => t.status !== 'completed'), ...upcoming]
      .sort((a, b) => `${a.dueDate ?? ''}${a.dueTime ?? ''}`.localeCompare(`${b.dueDate ?? ''}${b.dueTime ?? ''}`))[0];
    const todaySessions = (sessions ?? []).filter((s) => s.startedAt.startsWith(today) && s.status === 'completed');
    const focusMinutes = todaySessions.reduce((sum, s) => sum + Math.round(s.actualSec / 60), 0);
    const upcomingEvents = (events ?? []).filter((e) => !e.deletedAt && e.start.startsWith(today)).sort((a, b) => a.start.localeCompare(b.start));
    const recentNotes = (notes ?? []).filter((n) => !n.deletedAt).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4).map((n) => noteSchema.parse(n));
    return { liveTasks, todayTasks, upcoming, overdue, next, focusMinutes, todaySessions, upcomingEvents, recentNotes };
  }, [tasks, events, notes, sessions, today]);

  const completed = data.todayTasks.filter((t) => t.status === 'completed').length;
  const total = data.todayTasks.length;
  const completion = total === 0 ? 0 : Math.round((completed / total) * 100);
  const nextTask = data.next;

  const toggleTask = async (id: string) => {
    const task = (tasks ?? []).find((t) => t.id === id);
    if (!task) return;
    const status = task.status === 'completed' ? 'todo' : 'completed';
    await db.tasks.update(id, { status, completedAt: status === 'completed' ? new Date().toISOString() : null, updatedAt: new Date().toISOString() });
  };

  const widgets: Record<string, React.JSX.Element> = {
    overview: (
      <div className={`overview-grid ${compact ? 'overview-grid--compact' : ''}`}>
        <Card>
          <span className="u-caption">Tasks today</span>
          <strong className="stat-value">{data.todayTasks.filter((t) => t.status !== 'completed').length}</strong>
          <span className="u-caption">{completed} of {total} done</span>
          <div className="u-mt-2"><ProgressBar value={completion} label="Daily task completion" /></div>
        </Card>
        <Card>
          <span className="u-caption">Focus today</span>
          <strong className="stat-value">{minutesToLabel(data.focusMinutes)}</strong>
          <span className="u-caption">{data.todaySessions.length} completed {data.todaySessions.length === 1 ? 'session' : 'sessions'}</span>
        </Card>
        <Card>
          <span className="u-caption">Upcoming deadlines</span>
          <strong className="stat-value">{data.overdue.length + data.upcoming.length}</strong>
          <span className="u-caption">{data.overdue.length ? `${data.overdue.length} overdue` : 'Nothing overdue'}</span>
        </Card>
        <Card>
          <span className="u-caption">Scheduled events</span>
          <strong className="stat-value">{data.upcomingEvents.length}</strong>
          <span className="u-caption">on your calendar today</span>
        </Card>
      </div>
    ),
    next: (
      <Card>
        <div className="u-row-between u-mb-4">
          <h2 className="card__title">What's next</h2>
          <button className="u-caption" style={{ border: 0, background: 'transparent', color: 'var(--accent)' }} onClick={() => navigate('/planner')}>Open planner</button>
        </div>
        {nextTask ? (
          <div className="next-task">
            <span className="next-task__dot" />
            <div className="u-col u-gap-1 u-grow">
              <strong>{nextTask.title}</strong>
              <span className="u-caption">{nextTask.dueDate === today ? 'Today' : nextTask.dueDate}{nextTask.dueTime ? ` · ${nextTask.dueTime}` : ''} · {nextTask.durationMin} min</span>
            </div>
            <Button size="sm" variant="ghost" onClick={() => void toggleTask(nextTask.id)}>{nextTask.status === 'completed' ? 'Undo' : 'Done'}</Button>
          </div>
        ) : <EmptyState icon="check" title="Nothing scheduled" description="Your next task will appear here when you add one." />}
      </Card>
    ),
    plan: (
      <Card>
        <div className="u-row-between u-mb-4">
          <h2 className="card__title">Today's plan</h2>
          <IconButton label="Add task" icon="plus" onClick={() => setQuickCapture(true)} />
        </div>
        {data.todayTasks.length === 0 ? (
          <EmptyState icon="planner" title="No tasks for today" description="Capture something to get started." action={<Button size="sm" variant="primary" onClick={() => setQuickCapture(true)}>Add a task</Button>} />
        ) : (
          <div className="u-col u-gap-2">
            {data.todayTasks.map((task) => (
              <label key={task.id} className="home-task">
                <input type="checkbox" checked={task.status === 'completed'} onChange={() => void toggleTask(task.id)} />
                <span className={`home-task__title ${task.status === 'completed' ? 'is-done' : ''}`}>{task.title}</span>
                {task.priority === 'high' ? <span className="badge badge--danger">High</span> : null}
                <span className="u-caption u-grow" style={{ textAlign: 'right' }}>{task.dueTime ?? `${task.durationMin}m`}</span>
              </label>
            ))}
          </div>
        )}
      </Card>
    ),
    upcoming: (
      <Card>
        <div className="u-row-between u-mb-4">
          <h2 className="card__title">Next 7 days</h2>
          <span className="u-caption">{data.upcoming.length} tasks</span>
        </div>
        {data.upcoming.length === 0 ? <EmptyState icon="calendar" title="No upcoming tasks" /> : (
          <div className="u-col u-gap-2">
            {data.upcoming.slice(0, 6).map((task) => (
              <div key={task.id} className="u-row-between">
                <span className="u-truncate">{task.title}</span>
                <span className="u-caption">{task.dueDate}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    ),
    notes: (
      <Card>
        <div className="u-row-between u-mb-4">
          <h2 className="card__title">Recent notes</h2>
          <button className="u-caption" style={{ border: 0, background: 'transparent', color: 'var(--accent)' }} onClick={() => navigate('/notes')}>All notes</button>
        </div>
        {data.recentNotes.length === 0 ? <EmptyState icon="notes" title="No notes yet" action={<Button size="sm" variant="primary" onClick={() => setQuickCapture(true)}>Write one</Button>} /> : (
          <div className="u-col u-gap-2">
            {data.recentNotes.map((note) => (
              <button key={note.id} className="home-note" onClick={() => navigate('/notes')}>
                <Icon name="notes" size={16} />
                <span className="u-truncate u-grow">{note.title || 'Untitled note'}</span>
                <span className="u-caption">{new Date(note.updatedAt).toLocaleDateString()}</span>
              </button>
            ))}
          </div>
        )}
      </Card>
    ),
  };

  const moveWidget = async (id: string, direction: -1 | 1) => {
    if (!layout) return;
    const order = [...layout.order];
    const index = order.indexOf(id);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= order.length) return;
    [order[index], order[nextIndex]] = [order[nextIndex]!, order[index]!];
    await setHomeLayout({ ...layout, order });
  };

  const toggleWidget = async (id: string) => {
    if (!layout) return;
    const hidden = layout.hidden.includes(id) ? layout.hidden.filter((x) => x !== id) : [...layout.hidden, id];
    await setHomeLayout({ ...layout, hidden });
  };

  return (
    <div className="page page--pad">
      <div className="home-hero">
        <div>
          <span className="u-caption">{formatLongDate(today)} · {clock12()}</span>
          <h1 className="home-hero__title">{greeting()}, {profile?.name ?? 'Student'}.</h1>
          <p className="u-secondary">Here is what today looks like.</p>
        </div>
        <Button variant="ghost" icon="settings" onClick={() => setCustomizing((value) => !value)}>{customizing ? 'Done' : 'Customize'}</Button>
      </div>

      {customizing ? (
        <Card className="u-mb-4">
          <strong>Widgets</strong>
          <p className="u-caption u-mb-4">Hide what you don't need and reorder what stays. Saved to your workspace.</p>
          <div className="u-col u-gap-2">
            {layout.order.map((id) => (
              <div key={id} className="u-row-between">
                <span className="u-truncate" style={{ textTransform: 'capitalize' }}>{id}</span>
                <div className="u-row u-gap-1">
                  <IconButton label={`Hide ${id}`} icon={layout.hidden.includes(id) ? 'plus' : 'close'} onClick={() => void toggleWidget(id)} />
                  <IconButton label={`Move ${id} up`} icon="chevronLeft" style={{ transform: 'rotate(90deg)' }} onClick={() => void moveWidget(id, -1)} />
                  <IconButton label={`Move ${id} down`} icon="chevronRight" style={{ transform: 'rotate(90deg)' }} onClick={() => void moveWidget(id, 1)} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <div className="home-widgets">
        {layout.order.filter((id) => !layout.hidden.includes(id)).map((id) => <div key={id}>{widgets[id]}</div>)}
      </div>

      {data.overdue.length > 0 ? (
        <div className="home-overdue">
          <Icon name="bell" size={16} /> {data.overdue.length} overdue {data.overdue.length === 1 ? 'task' : 'tasks'}
          <button onClick={() => navigate('/planner')}>Review</button>
        </div>
      ) : null}
    </div>
  );
}
