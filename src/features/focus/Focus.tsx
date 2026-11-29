import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useNavigate } from 'react-router-dom';
import { db } from '../../data/db';
import { getPreference } from '../../data/repositories';
import { focusSessionSchema, type Subject } from '../../data/schema';
import { Button, Card, EmptyState, Field, Input, ProgressRing, Select, Tabs, Badge } from '../../design/primitives';
import { Icon } from '../../design/Icon';
import { toast } from '../../state/toasts';
import { minutesToLabel, secondsToClock, todayISO } from '../../lib/date';
import { IDLE_TIMER, createSession, durationForMode, finalize, pause, progressPercent, remainingSeconds, resume, type FocusMode, type TimerState } from './timer';
import './focus.css';

const MODES: { id: FocusMode; label: string }[] = [
  { id: 'pomodoro', label: 'Pomodoro' },
  { id: 'deep-work', label: 'Deep work' },
  { id: 'short-break', label: 'Short break' },
  { id: 'long-break', label: 'Long break' },
  { id: 'custom', label: 'Custom' },
];

function loadTimer(): TimerState {
  const raw = localStorage.getItem('studentos-one.focus.timer.v1');
  if (!raw) return IDLE_TIMER;
  try {
    const parsed = JSON.parse(raw) as TimerState;
    return parsed && typeof parsed === 'object' && 'status' in parsed ? { ...IDLE_TIMER, ...parsed } : IDLE_TIMER;
  } catch {
    return IDLE_TIMER;
  }
}

export function Focus() {
  const prefs = useLiveQuery(() => getPreference('default'), []);
  const navigate = useNavigate();
  const sessions = useLiveQuery(() => db.sessions.toArray(), []);
  const subjects = useLiveQuery(() => db.subjects.toArray(), []);
  const [timer, setTimer] = useState<TimerState>(loadTimer);
  const [now, setNow] = useState(Date.now());
  const [mode, setMode] = useState<FocusMode>('pomodoro');
  const [customMin, setCustomMin] = useState(45);
  const [subjectId, setSubjectId] = useState('');
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    const onVisible = () => setNow(Date.now());
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('studentos-one.focus.timer.v1', JSON.stringify(timer));
  }, [timer]);

  useEffect(() => {
    const state = loadTimer();
    if (state.status === 'running' && remainingSeconds(state, Date.now()) === 0) {
      void commit(finalize(state, Date.now(), 'completed'), IDLE_TIMER, 'Focus session completed while you were away');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commit = async (session: Parameters<typeof focusSessionSchema.parse>[0], next: TimerState, message?: string) => {
    await db.sessions.put(focusSessionSchema.parse(session));
    setTimer(next);
    if (message) toast(message, 'success');
  };

  const start = async () => {
    if (!prefs) return;
    const seconds = mode === 'custom' ? Math.max(1, customMin) * 60 : durationForMode(mode, prefs);
    const next = createSession(mode, seconds, Date.now(), subjectId || null, null);
    await db.sessions.put(focusSessionSchema.parse(finalize(next, Date.now(), 'running')));
    setTimer(next);
    toast('Focus session started', 'info');
  };

  const toggle = async () => {
    if (timer.status === 'running') setTimer(pause(timer, Date.now()));
    else if (timer.status === 'paused') setTimer(resume(timer, Date.now()));
    else await start();
  };

  const stop = async () => {
    if (timer.status === 'idle' || timer.status === 'completed') return;
    await commit(finalize(timer, Date.now(), 'abandoned'), IDLE_TIMER, 'Session stopped and recorded as interrupted');
  };

  const complete = async () => {
    if (timer.status === 'idle' || timer.status === 'completed') return;
    await commit(finalize(timer, Date.now(), 'completed'), IDLE_TIMER, 'Session completed');
  };

  const skip = async () => {
    if (timer.status !== 'idle' && timer.status !== 'completed') {
      await db.sessions.put(focusSessionSchema.parse(finalize(timer, Date.now(), 'abandoned')));
    }
    const nextCount = cycle + 1;
    setCycle(nextCount);
    setTimer(IDLE_TIMER);
    setMode(prefs && nextCount % prefs.sessionsBeforeLongBreak === 0 ? 'long-break' : 'short-break');
  };

  const remaining = remainingSeconds(timer, now);
  const progress = progressPercent(timer, now);
  const running = timer.status === 'running';

  const stats = useMemo(() => {
    const list = (sessions ?? []).filter((s) => s.status === 'completed').map((s) => focusSessionSchema.parse(s));
    const today = list.filter((s) => s.startedAt.startsWith(todayISO()));
    const week = list.filter((s) => Date.now() - new Date(s.startedAt).getTime() < 7 * 86_400_000);
    return {
      todayMinutes: Math.round(today.reduce((sum, s) => sum + s.actualSec, 0) / 60),
      weekMinutes: Math.round(week.reduce((sum, s) => sum + s.actualSec, 0) / 60),
      count: list.length,
    };
  }, [sessions]);

  const history = useMemo(() => [...(sessions ?? [])].sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, 8), [sessions]);

  return (
    <div className="page page--pad">
      <div className="page__header">
        <div>
          <h1 className="page__title">Focus Engine</h1>
          <p className="page__subtitle">A dedicated instrument for protecting your attention.</p>
        </div>
        <div className="u-row u-gap-2">
          <Badge tone="success">{minutesToLabel(stats.todayMinutes)} today</Badge>
          <Badge tone="neutral">{minutesToLabel(stats.weekMinutes)} this week</Badge>
        </div>
      </div>

      <div className="focus-layout">
        <Card className="focus-instrument">
          <Tabs label="Timer mode" value={mode} onChange={setMode} items={MODES} />
          {mode === 'custom' ? (
            <div className="u-mt-4">
              <Field label="Duration in minutes">
                <Input type="number" min={1} max={240} value={customMin} onChange={(e) => setCustomMin(Number(e.target.value))} />
              </Field>
            </div>
          ) : null}
          <div className="u-mt-4">
            <Field label="Linked subject" hint="Optional — used for subject-wise focus analytics">
              <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                <option value="">No subject</option>
                {(subjects ?? []).map((subject: Subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
              </Select>
            </Field>
          </div>

          <div className="focus-dial">
            <ProgressRing value={timer.status === 'idle' ? 0 : progress} size={260} stroke={9}>
              <div className="u-col u-center u-gap-1">
                <span className="u-caption" style={{ textTransform: 'uppercase', letterSpacing: '0.14em' }}>
                  {timer.status === 'idle' ? mode.replace('-', ' ') : timer.status}
                </span>
                <span className="focus-dial__time u-mono">{secondsToClock(timer.status === 'idle' ? (mode === 'custom' ? customMin * 60 : durationForMode(mode, prefs ?? { focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15 })) : remaining)}</span>
                <span className="u-caption">{timer.plannedSec > 0 ? `${minutesToLabel(Math.round(timer.plannedSec / 60))} planned` : 'Ready when you are'}</span>
              </div>
            </ProgressRing>
          </div>

          <div className="focus-controls">
            <Button variant="primary" size="lg" icon={running ? 'pause' : 'play'} onClick={() => void toggle()}>
              {running ? 'Pause' : timer.status === 'paused' ? 'Resume' : 'Start'}
            </Button>
            <Button variant="ghost" icon="check" onClick={() => void complete()} disabled={timer.status === 'idle' || timer.status === 'completed'}>Finish</Button>
            <Button variant="ghost" icon="stop" onClick={() => void stop()} disabled={timer.status === 'idle' || timer.status === 'completed'}>Stop</Button>
            <Button variant="ghost" icon="skip" onClick={() => void skip()}>Skip</Button>
          </div>
          <p className="u-caption u-center u-mt-4">Timing is anchored to the wall clock, so refresh, tab suspension and device sleep cannot slow the countdown.</p>
        </Card>

        <div className="focus-side">
          <Card>
            <h2 className="card__title u-mb-4">Session history</h2>
            {history.length === 0 ? <EmptyState icon="focus" title="No sessions yet" description="Complete a session and it will appear here." /> : (
              <div className="u-col u-gap-2">
                {history.map((session) => (
                  <div key={session.id} className="focus-session">
                    <Icon name={session.status === 'completed' ? 'check' : 'close'} size={15} />
                    <span className="u-col u-gap-1 u-grow">
                      <strong className="u-truncate" style={{ textTransform: 'capitalize' }}>{session.mode.replace('-', ' ')}</strong>
                      <span className="u-caption">{new Date(session.startedAt).toLocaleString()}</span>
                    </span>
                    <span className="u-caption">{minutesToLabel(Math.round(session.actualSec / 60))}</span>
                    <Badge tone={session.status === 'completed' ? 'success' : 'neutral'}>{session.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card>
            <h2 className="card__title u-mb-4">Your settings</h2>
            <div className="u-col u-gap-2 u-caption">
              <div className="u-row-between"><span>Focus length</span><strong>{prefs?.focusMinutes ?? 25} min</strong></div>
              <div className="u-row-between"><span>Short break</span><strong>{prefs?.shortBreakMinutes ?? 5} min</strong></div>
              <div className="u-row-between"><span>Long break</span><strong>{prefs?.longBreakMinutes ?? 15} min</strong></div>
              <div className="u-row-between"><span>Sessions before long break</span><strong>{prefs?.sessionsBeforeLongBreak ?? 4}</strong></div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/settings')}>Change in Settings</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
