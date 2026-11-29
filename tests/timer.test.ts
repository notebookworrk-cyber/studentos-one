import { describe, expect, it } from 'vitest';
import { createSession, durationForMode, finalize, pause, progressPercent, remainingSeconds, resume } from '../src/features/focus/timer';

describe('timestamp-based focus timer', () => {
  it('derives remaining time from wall clock, not interval ticks', () => {
    const now = 1_000_000;
    const state = createSession('pomodoro', 1500, now);
    expect(remainingSeconds(state, now)).toBe(1500);
    expect(remainingSeconds(state, now + 500_000)).toBe(1000);
    expect(remainingSeconds(state, now + 1_500_000)).toBe(0);
  });

  it('pauses and resumes without losing time', () => {
    const now = 1_000_000;
    const running = createSession('custom', 600, now);
    const paused = pause(running, now + 120_000);
    expect(paused.status).toBe('paused');
    expect(paused.remainingSec).toBe(480);
    const resumed = resume(paused, now + 500_000);
    expect(resumed.status).toBe('running');
    expect(remainingSeconds(resumed, now + 540_000)).toBe(440);
  });

  it('records a completed session exactly once with planned duration', () => {
    const state = createSession('deep-work', 3600, 1_000_000);
    const session = finalize(state, 1_000_000 + 3_600_000, 'completed');
    expect(session.id).toBe(state.sessionId);
    expect(session.status).toBe('completed');
    expect(session.actualSec).toBe(3600);
    expect(session.endedAt).not.toBeNull();
  });

  it('marks interrupted sessions with actual elapsed time, not completion', () => {
    const state = createSession('pomodoro', 1500, 1_000_000);
    const session = finalize(state, 1_000_000 + 300_000, 'abandoned');
    expect(session.status).toBe('abandoned');
    expect(session.actualSec).toBe(300);
  });

  it('uses configured durations for modes', () => {
    const prefs = { focusMinutes: 30, shortBreakMinutes: 7, longBreakMinutes: 20 };
    expect(durationForMode('pomodoro', prefs)).toBe(1800);
    expect(durationForMode('short-break', prefs)).toBe(420);
    expect(durationForMode('long-break', prefs)).toBe(1200);
    expect(durationForMode('deep-work', prefs)).toBe(3000);
  });

  it('reports progress monotonically', () => {
    const state = createSession('custom', 100, 1_000_000);
    expect(progressPercent(state, 1_000_000)).toBe(0);
    expect(progressPercent(state, 1_000_000 + 50_000)).toBe(50);
    expect(progressPercent(state, 1_000_000 + 200_000)).toBe(100);
  });
});
