import { useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { getPreference, setPreferences } from '../../data/repositories';
import { importLegacyBackup, previewLegacyBackup, type ImportResult } from '../../data/legacy';
import { profileSchema, type Preferences } from '../../data/schema';
import { useProfile } from '../../state/profile';
import { useUI } from '../../state/ui';
import { toast } from '../../state/toasts';
import { Badge, Button, Card, Field, Input, Select, Switch, Tabs } from '../../design/primitives';
import './settings.css';

const ACCENTS = [
  { id: 'violet', label: 'Violet' },
  { id: 'blue', label: 'Blue' },
  { id: 'green', label: 'Green' },
  { id: 'amber', label: 'Amber' },
];

export function Settings() {
  const prefs = useLiveQuery(() => getPreference('default'), []);
  const profile = useProfile((state) => state.profile);
  const [tab, setTab] = useState<'profile' | 'appearance' | 'focus' | 'data'>('profile');
  const [name, setName] = useState(profile?.name ?? '');
  const [level, setLevel] = useState(profile?.academicLevel ?? '');
  const [school, setSchool] = useState(profile?.school ?? '');
  const [importPreview, setImportPreview] = useState<ImportResult | null>(null);
  const [importText, setImportText] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const saveProfile = async () => {
    if (!profile || !name.trim()) return;
    const next = profileSchema.parse({ ...profile, name: name.trim(), academicLevel: level.trim(), school: school.trim(), updatedAt: new Date().toISOString() });
    await db.profiles.put(next);
    useProfile.getState().setProfile(next);
    toast('Profile saved', 'success');
  };

  const updatePrefs = async (changes: Partial<Preferences>) => {
    if (!prefs) return;
    const next = { ...prefs, ...changes };
    await setPreferences(next);
    useUI.getState().applyPreferences(next);
  };

  const exportAll = async () => {
    const payload: Record<string, unknown> = {};
    const tables = [db.profiles, db.preferences, db.subjects, db.chapters, db.topics, db.resources, db.notes,
      db.folders, db.tasks, db.events, db.timetable, db.assignments, db.sessions, db.decks, db.cards,
      db.reviews, db.goals, db.habits, db.habitLogs, db.conversations, db.messages, db.progress, db.meta];
    for (const table of tables) payload[table.name] = await table.toArray();
    const blob = new Blob([JSON.stringify({ app: 'studentos-one', version: 1, exportedAt: new Date().toISOString(), data: payload }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studentos-one-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup exported', 'success');
  };

  const readFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    setImportText(text);
    setImportPreview(await previewLegacyBackup(text));
  };

  return (
    <div className="page page--pad">
      <div className="page__header">
        <div>
          <h1 className="page__title">Settings</h1>
          <p className="page__subtitle">Your workspace, your preferences, your data.</p>
        </div>
      </div>
      <Tabs
        label="Settings sections"
        value={tab}
        onChange={setTab}
        items={[
          { id: 'profile', label: 'Profile' }, { id: 'appearance', label: 'Appearance' },
          { id: 'focus', label: 'Focus' }, { id: 'data', label: 'Data' },
        ]}
      />

      <div className="settings-content u-mt-5">
        {tab === 'profile' ? (
          <Card>
            <h2 className="card__title u-mb-4">Profile</h2>
            <div className="settings-form">
              <Field label="Display name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label="Academic level" hint="Optional"><Input value={level} onChange={(e) => setLevel(e.target.value)} placeholder="e.g. Grade 12" /></Field>
              <Field label="School" hint="Optional"><Input value={school} onChange={(e) => setSchool(e.target.value)} /></Field>
            </div>
            <Button variant="primary" icon="check" className="u-mt-4" onClick={() => void saveProfile()}>Save profile</Button>
          </Card>
        ) : null}

        {tab === 'appearance' ? (
          <Card>
            <h2 className="card__title u-mb-4">Appearance</h2>
            <div className="settings-form">
              <Field label="Theme">
                <Select value={prefs?.theme ?? 'dark'} onChange={(e) => void updatePrefs({ theme: e.target.value as Preferences['theme'] })}>
                  <option value="dark">Dark</option><option value="light">Light</option><option value="system">System</option>
                </Select>
              </Field>
              <Field label="Accent">
                <Select value={prefs?.accent ?? 'violet'} onChange={(e) => void updatePrefs({ accent: e.target.value })}>
                  {ACCENTS.map((accent) => <option key={accent.id} value={accent.id}>{accent.label}</option>)}
                </Select>
              </Field>
              <div className="u-col u-gap-3">
                <Switch label="Reduce motion" checked={prefs?.reduceMotion ?? false} onChange={(e) => void updatePrefs({ reduceMotion: e.target.checked })} />
                <Switch label="Compact layout" checked={prefs?.compact ?? false} onChange={(e) => void updatePrefs({ compact: e.target.checked })} />
                <Switch label="Notifications" checked={prefs?.notifications ?? true} onChange={(e) => void updatePrefs({ notifications: e.target.checked })} />
              </div>
            </div>
          </Card>
        ) : null}

        {tab === 'focus' ? (
          <Card>
            <h2 className="card__title u-mb-4">Focus settings</h2>
            <div className="settings-form">
              <Field label="Focus length (minutes)"><Input type="number" min={1} value={prefs?.focusMinutes ?? 25} onChange={(e) => void updatePrefs({ focusMinutes: Number(e.target.value) })} /></Field>
              <Field label="Short break (minutes)"><Input type="number" min={1} value={prefs?.shortBreakMinutes ?? 5} onChange={(e) => void updatePrefs({ shortBreakMinutes: Number(e.target.value) })} /></Field>
              <Field label="Long break (minutes)"><Input type="number" min={1} value={prefs?.longBreakMinutes ?? 15} onChange={(e) => void updatePrefs({ longBreakMinutes: Number(e.target.value) })} /></Field>
              <Field label="Sessions before long break"><Input type="number" min={1} value={prefs?.sessionsBeforeLongBreak ?? 4} onChange={(e) => void updatePrefs({ sessionsBeforeLongBreak: Number(e.target.value) })} /></Field>
              <Field label="Daily focus goal (minutes)"><Input type="number" min={0} value={prefs?.dailyGoalMinutes ?? 120} onChange={(e) => void updatePrefs({ dailyGoalMinutes: Number(e.target.value) })} /></Field>
              <Switch label="Automatically start breaks" checked={prefs?.autoStartBreaks ?? false} onChange={(e) => void updatePrefs({ autoStartBreaks: e.target.checked })} />
            </div>
          </Card>
        ) : null}

        {tab === 'data' ? (
          <div className="u-col u-gap-4">
            <Card>
              <div className="u-row-between">
                <div className="u-col u-gap-1"><h2 className="card__title">Your data</h2><span className="u-caption">Everything is stored locally in IndexedDB on this device.</span></div>
                <Button variant="ghost" icon="download" onClick={() => void exportAll()}>Export backup</Button>
              </div>
            </Card>
            <Card>
              <h2 className="card__title u-mb-4">Import a StudentOS backup</h2>
              <input ref={fileRef} type="file" accept="application/json,.json" onChange={(e) => void readFile(e.target.files?.[0])} />
              {importPreview ? (
                <div className="u-col u-gap-2 u-mt-4">
                  <Badge tone={importPreview.ok ? 'success' : 'danger'}>{importPreview.ok ? 'Backup looks valid' : importPreview.error}</Badge>
                  {importPreview.ok ? <span className="u-caption">{importPreview.tasks} tasks · {importPreview.notes} notes · {importPreview.subjects} subjects · {importPreview.events} events</span> : null}
                  {importPreview.ok ? (
                    <Button variant="primary" onClick={async () => {
                      const result = await importLegacyBackup(importText);
                      toast(result.ok ? `Imported ${result.tasks + result.notes + result.subjects + result.events} records` : 'Import failed', result.ok ? 'success' : 'error');
                      setImportPreview(null);
                    }}>Import into this workspace</Button>
                  ) : null}
                </div>
              ) : <p className="u-caption u-mt-4">Preview appears here before anything is written. Existing records are never silently overwritten.</p>}
            </Card>
            <Card>
              <h2 className="card__title u-mb-4">Privacy</h2>
              <p className="u-caption">No analytics are sent anywhere. AI prompts are never transmitted without an explicitly configured provider, and credentials are never stored in browser-accessible code.</p>
            </Card>
          </div>
        ) : null}
      </div>
    </div>
  );
}
