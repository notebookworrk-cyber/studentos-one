import type { FocusSession } from '../../data/schema';
import { uid } from '../../lib/id';

export type FocusMode = FocusSession['mode'];
export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface TimerState {
  sessionId: string | null;
  mode: FocusMode;
  status: TimerStatus;
  plannedSec: number;
  remainingSec: number;
  targetEndAt: number | null;
  startedAt: string | null;
  subjectId: string | null;
  taskId: string | null;
}

export const IDLE_TIMER: TimerState = {
  sessionId: null,
  mode: 'pomodoro',
  status: 'idle',
  plannedSec: 0,
  remainingSec: 0,
  targetEndAt: null,
  startedAt: null,
  subjectId: null,
  taskId: null,
};

export function durationForMode(mode: FocusMode, prefs: { focusMinutes: number; shortBreakMinutes: number; longBreakMinutes: number }): number {
  switch (mode) {
    case 'pomodoro': return prefs.focusMinutes * 60;
    case 'deep-work': return Math.max(prefs.focusMinutes, 50) * 60;
    case 'short-break': return prefs.shortBreakMinutes * 60;
    case 'long-break': return prefs.longBreakMinutes * 60;
    case 'custom': return 25 * 60;
  }
}

export function createSession(mode: FocusMode, plannedSec: number, now = Date.now(), subjectId: string | null = null, taskId: string | null = null): TimerState {
  return {
    sessionId: uid('focus'),
    mode,
    status: 'running',
    plannedSec,
    remainingSec: plannedSec,
    targetEndAt: now + plannedSec * 1000,
    startedAt: new Date(now).toISOString(),
    subjectId,
    taskId,
  };
}

export function remainingSeconds(state: TimerState, now = Date.now()): number {
  if (state.status === 'idle' || state.status === 'completed') return state.remainingSec;
  if (state.status === 'paused' || state.targetEndAt === null) return state.remainingSec;
  return Math.max(0, Math.ceil((state.targetEndAt - now) / 1000));
}

export function pause(state: TimerState, now = Date.now()): TimerState {
  if (state.status !== 'running') return state;
  return { ...state, status: 'paused', remainingSec: remainingSeconds(state, now), targetEndAt: null };
}

export function resume(state: TimerState, now = Date.now()): TimerState {
  if (state.status !== 'paused') return state;
  return { ...state, status: 'running', targetEndAt: now + state.remainingSec * 1000 };
}

export function finalize(state: TimerState, now = Date.now(), status: FocusSession['status'] = 'completed'): FocusSession {
  const elapsed = state.plannedSec - remainingSeconds(state, now);
  return {
    id: state.sessionId ?? uid('focus'),
    mode: state.mode,
    startedAt: state.startedAt ?? new Date(now).toISOString(),
    endedAt: new Date(now).toISOString(),
    plannedSec: state.plannedSec,
    actualSec: status === 'completed' ? state.plannedSec : Math.max(0, Math.min(state.plannedSec, elapsed)),
    status,
    subjectId: state.subjectId,
    taskId: state.taskId,
    rating: null,
    note: '',
  };
}

export function progressPercent(state: TimerState, now = Date.now()): number {
  if (state.plannedSec <= 0) return 0;
  const remaining = remainingSeconds(state, now);
  return Math.max(0, Math.min(100, ((state.plannedSec - remaining) / state.plannedSec) * 100));
}
