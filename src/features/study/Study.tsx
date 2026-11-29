import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { subjectSchema, chapterSchema, topicSchema, type TopicStatus } from '../../data/schema';
import { uid } from '../../lib/id';
import { Button, Card, EmptyState, Field, Input, Modal, ProgressBar, Select, Textarea, Badge } from '../../design/primitives';
import { Icon } from '../../design/Icon';
import { toast } from '../../state/toasts';
import './study.css';

const SUBJECT_COLORS = ['#B98AFF', '#9077FF', '#D4674C', '#A7A3E8', '#A45A5F', '#A9BD87', '#548A90', '#D9BF5A'];
const statuses: { id: TopicStatus; label: string }[] = [
  { id: 'not-started', label: 'Not started' },
  { id: 'learning', label: 'Learning' },
  { id: 'needs-practice', label: 'Needs practice' },
  { id: 'needs-revision', label: 'Needs revision' },
  { id: 'completed', label: 'Completed' },
];

export function Study() {
  const subjects = useLiveQuery(() => db.subjects.toArray(), []);
  const chapters = useLiveQuery(() => db.chapters.toArray(), []);
  const topics = useLiveQuery(() => db.topics.toArray(), []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<'subject' | 'chapter' | 'topic' | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(SUBJECT_COLORS[0]!);
  const [chapterId, setChapterId] = useState('');

  const selected = useMemo(() => {
    const list = subjects ?? [];
    return list.find((s) => s.id === selectedId) ?? list[0] ?? null;
  }, [subjects, selectedId]);

  const subjectChapters = useMemo(() => (chapters ?? []).filter((c) => c.subjectId === selected?.id).sort((a, b) => a.order - b.order), [chapters, selected]);
  const subjectTopics = useMemo(() => (topics ?? []).filter((t) => t.subjectId === selected?.id), [topics, selected]);
  const completed = subjectTopics.filter((t) => t.status === 'completed').length;
  const progress = subjectTopics.length === 0 ? 0 : Math.round((completed / subjectTopics.length) * 100);

  const openDialog = (kind: 'subject' | 'chapter' | 'topic') => {
    setName(''); setDescription(''); setChapterId(subjectChapters[0]?.id ?? ''); setDialog(kind);
  };

  const save = async () => {
    if (!name.trim()) { toast('Give it a name first', 'warning'); return; }
    const now = new Date().toISOString();
    if (dialog === 'subject') {
      const subject = subjectSchema.parse({
        id: uid('subject'), name: name.trim(), color, icon: 'study', level: '', year: '',
        description: description.trim(), teacher: '', archived: false, createdAt: now, updatedAt: now,
      });
      await db.subjects.add(subject);
      setSelectedId(subject.id);
      toast('Subject created', 'success');
    } else if (dialog === 'chapter' && selected) {
      await db.chapters.add(chapterSchema.parse({
        id: uid('chapter'), subjectId: selected.id, title: name.trim(), description: description.trim(),
        order: subjectChapters.length, deadline: null, createdAt: now, updatedAt: now,
      }));
      toast('Chapter added', 'success');
    } else if (dialog === 'topic' && selected) {
      const target = chapterId || subjectChapters[0]?.id;
      if (!target) { toast('Add a chapter first', 'warning'); return; }
      await db.topics.add(topicSchema.parse({
        id: uid('topic'), subjectId: selected.id, chapterId: target, title: name.trim(),
        description: description.trim(), status: 'not-started', order: subjectTopics.length,
        createdAt: now, updatedAt: now,
      }));
      toast('Topic added', 'success');
    }
    setDialog(null);
  };

  const setStatus = async (id: string, status: TopicStatus) => {
    await db.topics.update(id, { status, updatedAt: new Date().toISOString() });
  };

  return (
    <div className="page page--pad">
      <div className="page__header">
        <div>
          <h1 className="page__title">Study Hub</h1>
          <p className="page__subtitle">Organize subjects, chapters and topics into a structure you can actually follow.</p>
        </div>
        <Button variant="primary" icon="plus" onClick={() => openDialog('subject')}>New subject</Button>
      </div>

      {!subjects || subjects.length === 0 ? (
        <Card><EmptyState icon="study" title="No subjects yet" description="Add your first subject to start building your syllabus." action={<Button variant="primary" onClick={() => openDialog('subject')}>Add a subject</Button>} /></Card>
      ) : (
        <div className="study-layout">
          <div className="study-subjects">
            {subjects.map((subject) => {
              const count = (topics ?? []).filter((t) => t.subjectId === subject.id).length;
              return (
                <button key={subject.id} className={`study-subject ${selected?.id === subject.id ? 'is-selected' : ''}`} onClick={() => setSelectedId(subject.id)}>
                  <span className="study-subject__mark" style={{ background: subject.color }}><Icon name="study" size={18} /></span>
                  <span className="u-col u-gap-1 u-grow" style={{ textAlign: 'left' }}>
                    <strong>{subject.name}</strong>
                    <span className="u-caption">{count} {count === 1 ? 'topic' : 'topics'}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="study-detail">
            {selected ? (
              <>
                <Card>
                  <div className="u-row-between">
                    <div className="u-row u-gap-3">
                      <span className="study-subject__mark" style={{ background: selected.color }}><Icon name="study" size={20} /></span>
                      <div className="u-col u-gap-1">
                        <h2 className="study-detail__title">{selected.name}</h2>
                        <span className="u-caption">{subjectChapters.length} chapters · {subjectTopics.length} topics</span>
                      </div>
                    </div>
                    <Badge tone="success">{progress}% complete</Badge>
                  </div>
                  {selected.description ? <p className="u-secondary u-mt-4">{selected.description}</p> : null}
                  <div className="u-mt-4"><ProgressBar value={progress} label={`${selected.name} progress`} /></div>
                </Card>

                <div className="u-row-between u-mt-6">
                  <h2 className="page__title" style={{ fontSize: 22 }}>Chapters & topics</h2>
                  <div className="u-row u-gap-2">
                    <Button variant="ghost" icon="plus" onClick={() => openDialog('topic')}>Topic</Button>
                    <Button variant="ghost" icon="plus" onClick={() => openDialog('chapter')}>Chapter</Button>
                  </div>
                </div>

                {subjectChapters.length === 0 ? (
                  <Card className="u-mt-4"><EmptyState icon="book" title="No chapters yet" description="Add a chapter, then break it into topics." /></Card>
                ) : (
                  <div className="u-col u-gap-3 u-mt-4">
                    {subjectChapters.map((chapter) => {
                      const chapterTopics = subjectTopics.filter((t) => t.chapterId === chapter.id);
                      return (
                        <Card key={chapter.id}>
                          <div className="u-row-between">
                            <div className="u-row u-gap-2"><Icon name="book" size={17} /><strong>{chapter.title}</strong></div>
                            <span className="u-caption">{chapterTopics.filter((t) => t.status === 'completed').length}/{chapterTopics.length}</span>
                          </div>
                          {chapter.description ? <p className="u-caption u-mt-2">{chapter.description}</p> : null}
                          <div className="u-col u-gap-2 u-mt-4">
                            {chapterTopics.length === 0 ? <span className="u-caption">No topics in this chapter.</span> : chapterTopics.map((topic) => (
                              <div key={topic.id} className="study-topic">
                                <Icon name={topic.status === 'completed' ? 'check' : 'focus'} size={15} />
                                <span className="u-grow u-truncate">{topic.title}</span>
                                <Select
                                  value={topic.status}
                                  onChange={(e) => void setStatus(topic.id, e.target.value as TopicStatus)}
                                  aria-label={`Status for ${topic.title}`}
                                  style={{ maxWidth: 150 }}
                                >
                                  {statuses.map((status) => <option key={status.id} value={status.id}>{status.label}</option>)}
                                </Select>
                              </div>
                            ))}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      )}

      {dialog ? (
        <Modal
          title={dialog === 'subject' ? 'New subject' : dialog === 'chapter' ? 'New chapter' : 'New topic'}
          onClose={() => setDialog(null)}
          footer={<><Button variant="primary" icon="check" onClick={() => void save()}>Save</Button><Button variant="ghost" onClick={() => setDialog(null)}>Cancel</Button></>}
        >
          <div className="u-col u-gap-4">
            <Field label={dialog === 'subject' ? 'Subject name' : dialog === 'chapter' ? 'Chapter title' : 'Topic title'}>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Biology" autoFocus />
            </Field>
            <Field label="Description" hint="Optional">
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A short description…" />
            </Field>
            {dialog === 'subject' ? (
              <Field label="Colour">
                <div className="u-row u-wrap u-gap-2">
                  {SUBJECT_COLORS.map((option) => (
                    <button key={option} className={`color-swatch ${color === option ? 'is-selected' : ''}`} style={{ background: option }} onClick={() => setColor(option)} aria-label={`Colour ${option}`} />
                  ))}
                </div>
              </Field>
            ) : null}
            {dialog === 'topic' && subjectChapters.length > 0 ? (
              <Field label="Chapter">
                <Select value={chapterId} onChange={(e) => setChapterId(e.target.value)}>
                  {subjectChapters.map((chapter) => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}
                </Select>
              </Field>
            ) : null}
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
