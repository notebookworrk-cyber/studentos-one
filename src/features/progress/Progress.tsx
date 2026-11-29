import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { focusSessionSchema, taskSchema, topicSchema, reviewSchema, goalSchema } from '../../data/schema';
import { addDays, minutesToLabel, todayISO } from '../../lib/date';
import { Badge, Card, EmptyState, ProgressBar } from '../../design/primitives';
import { Icon } from '../../design/Icon';
import './progress.css';

export function Progress() {
  const sessions = useLiveQuery(() => db.sessions.toArray(), []);
  const tasks = useLiveQuery(() => db.tasks.toArray(), []);
  const topics = useLiveQuery(() => db.topics.toArray(), []);
  const reviews = useLiveQuery(() => db.reviews.toArray(), []);
  const allGoals = useLiveQuery(() => db.goals.toArray(), []);
  const subjects = useLiveQuery(() => db.subjects.toArray(), []);

  const stats = useMemo(() => {
    const doneSessions = (sessions ?? []).filter((s) => s.status === 'completed').map((s) => focusSessionSchema.parse(s));
    const doneTasks = (tasks ?? []).filter((t) => t.status === 'completed' && !t.deletedAt).map((t) => taskSchema.parse(t));
    const allTopics = (topics ?? []).map((t) => topicSchema.parse(t));
    const allReviews = (reviews ?? []).map((r) => reviewSchema.parse(r));
    const focusMinutes = Math.round(doneSessions.reduce((sum, s) => sum + s.actualSec, 0) / 60);
    const days = new Set(doneSessions.map((s) => s.startedAt.slice(0, 10)));
    return {
      focusMinutes,
      sessions: doneSessions.length,
      tasks: doneTasks.length,
      topics: allTopics.filter((t) => t.status === 'completed').length,
      totalTopics: allTopics.length,
      reviews: allReviews.length,
      activeDays: days.size,
      doneSessions,
      allTopics,
    };
  }, [sessions, tasks, topics, reviews]);

  const bars = useMemo(() => {
    const today = todayISO();
    return Array.from({ length: 7 }, (_, i) => {
      const day = addDays(today, i - 6);
      const minutes = stats.doneSessions
        .filter((s) => s.startedAt.startsWith(day))
        .reduce((sum, s) => sum + s.actualSec, 0) / 60;
      return { day, minutes: Math.round(minutes) };
    });
  }, [stats.doneSessions]);

  const maxMinutes = Math.max(10, ...bars.map((bar) => bar.minutes));

  const subjectDistribution = useMemo(() => {
    const map = new Map<string, number>();
    for (const session of stats.doneSessions) {
      const key = session.subjectId ?? 'none';
      map.set(key, (map.get(key) ?? 0) + Math.round(session.actualSec / 60));
    }
    return [...map.entries()]
      .map(([key, minutes]) => ({ name: (subjects ?? []).find((s) => s.id === key)?.name ?? 'No subject', minutes }))
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, 6);
  }, [stats.doneSessions, subjects]);

  const insights = useMemo(() => {
    const result: string[] = [];
    const overdue = (tasks ?? []).filter((t) => !t.deletedAt && t.status !== 'completed' && t.dueDate && t.dueDate < todayISO());
    if (overdue.length) result.push(`${overdue.length} ${overdue.length === 1 ? 'task is' : 'tasks are'} overdue and could be rescheduled.`);
    const revision = stats.allTopics.filter((t) => t.status === 'needs-revision');
    if (revision.length) result.push(`${revision.length} ${revision.length === 1 ? 'topic needs' : 'topics need'} revision.`);
    const best = [...bars].sort((a, b) => b.minutes - a.minutes)[0];
    if (best && best.minutes > 0) result.push(`Your most consistent recent focus day was ${new Date(`${best.day}T00:00:00`).toLocaleDateString(undefined, { weekday: 'long' })}.`);
    if (subjectDistribution.length > 1) result.push(`${subjectDistribution[0]!.name} received the most focus time recently.`);
    if (result.length === 0) result.push('Add tasks, sessions and topics to unlock meaningful insights. Time spent is never treated as learning achieved.');
    return result;
  }, [tasks, stats.allTopics, bars, subjectDistribution]);

  const goals = (allGoals ?? []).map((g: unknown) => goalSchema.parse(g)).filter((g) => g.status === 'active');

  return (
    <div className="page page--pad">
      <div className="page__header">
        <div>
          <h1 className="page__title">Progress</h1>
          <p className="page__subtitle">Everything here comes from recorded activity. No invented scores.</p>
        </div>
        <Badge tone="neutral">{stats.activeDays} active {stats.activeDays === 1 ? 'day' : 'days'}</Badge>
      </div>

      <div className="progress-stats">
        <Card><span className="u-caption">Focus time</span><strong className="progress-stats__value">{minutesToLabel(stats.focusMinutes)}</strong><span className="u-caption">{stats.sessions} sessions</span></Card>
        <Card><span className="u-caption">Tasks completed</span><strong className="progress-stats__value">{stats.tasks}</strong><span className="u-caption">recorded</span></Card>
        <Card><span className="u-caption">Topics completed</span><strong className="progress-stats__value">{stats.topics}<span className="u-muted" style={{ fontSize: 16 }}>/{stats.totalTopics}</span></strong><span className="u-caption">across all subjects</span></Card>
        <Card><span className="u-caption">Reviews</span><strong className="progress-stats__value">{stats.reviews}</strong><span className="u-caption">recorded</span></Card>
      </div>

      <div className="progress-charts">
        <Card>
          <h2 className="card__title u-mb-4">Focus — last 7 days</h2>
          <div className="bars">
            {bars.map((bar) => (
              <div key={bar.day} className="bars__item">
                <div className="bars__track">
                  <div className="bars__fill" style={{ height: `${Math.max(2, (bar.minutes / maxMinutes) * 100)}%` }} title={`${bar.minutes} minutes`} />
                </div>
                <span className="u-caption">{new Date(`${bar.day}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' })}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="card__title u-mb-4">Focus by subject</h2>
          {subjectDistribution.length === 0 ? <EmptyState icon="progress" title="No subject-linked sessions" /> : (
            <div className="u-col u-gap-3">
              {subjectDistribution.map((item) => (
                <div key={item.name}>
                  <div className="u-row-between u-caption"><span>{item.name}</span><span>{minutesToLabel(item.minutes)}</span></div>
                  <div className="u-mt-2"><ProgressBar value={(item.minutes / Math.max(1, stats.focusMinutes)) * 100} label={`${item.name} share of focus time`} /></div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="progress-charts u-mt-4">
        <Card>
          <h2 className="card__title u-mb-4">Insights</h2>
          <div className="u-col u-gap-3">
            {insights.map((insight) => (
              <div key={insight} className="insight"><Icon name="sparkle" size={16} /><span>{insight}</span></div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="card__title u-mb-4">Goals</h2>
          {goals.length === 0 ? <EmptyState icon="target" title="No active goals" description="Goals can be created in Settings or Planner in a future iteration." /> : (
            <div className="u-col u-gap-3">
              {goals.map((goal) => (
                <div key={goal.id}>
                  <div className="u-row-between"><strong>{goal.title}</strong><span className="u-caption">{goal.deadline ?? 'No deadline'}</span></div>
                  <div className="u-mt-2"><ProgressBar value={goal.status === 'completed' ? 100 : 0} label={`${goal.title} progress`} /></div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
