import { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { noteSchema, noteFolderSchema, type Note } from '../../data/schema';
import { uid } from '../../lib/id';
import { Badge, Button, Card, EmptyState, Field, IconButton, Input, Modal, Select, Tabs } from '../../design/primitives';
import { Icon, type IconName } from '../../design/Icon';
import { toast } from '../../state/toasts';
import './notes.css';

const TEMPLATES = [
  { id: 'lecture', label: 'Lecture notes', html: '<h2>Lecture notes</h2><p><strong>Topic:</strong> </p><h3>Key ideas</h3><ul><li></li></ul><h3>Questions</h3><p></p>' },
  { id: 'summary', label: 'Chapter summary', html: '<h2>Chapter summary</h2><p><strong>Chapter:</strong> </p><h3>What I learned</h3><p></p><h3>Still unclear</h3><p></p>' },
  { id: 'revision', label: 'Revision sheet', html: '<h2>Revision sheet</h2><h3>Definitions</h3><p></p><h3>Formulas</h3><p></p><h3>Common mistakes</h3><p></p>' },
  { id: 'qa', label: 'Question & answer', html: '<h2>Question & answer</h2><p><strong>Q:</strong> </p><p><strong>A:</strong> </p>' },
  { id: 'formula', label: 'Formula sheet', html: '<h2>Formula sheet</h2><p></p>' },
  { id: 'personal', label: 'Blank note', html: '<h2></h2><p></p>' },
];

type View = 'all' | 'bookmarks' | 'archive' | 'trash';

export function Notes() {
  const notes = useLiveQuery(() => db.notes.toArray(), []);
  const folders = useLiveQuery(() => db.folders.toArray(), []);
  const [view, setView] = useState<View>('all');
  const [query, setQuery] = useState('');
  const [folderId, setFolderId] = useState('all');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [templateOpen, setTemplateOpen] = useState(false);
  const [folderOpen, setFolderOpen] = useState(false);
  const [folderName, setFolderName] = useState('');
  const editorRef = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<number | null>(null);
  const activeNoteId = useRef<string | null>(null);

  const active = useMemo(() => (notes ?? []).find((n) => n.id === activeId) ?? null, [notes, activeId]);

  const filtered = useMemo(() => {
    let list = (notes ?? []).map((n) => noteSchema.parse(n));
    if (view === 'bookmarks') list = list.filter((n) => n.favorite && !n.deletedAt);
    else if (view === 'archive') list = list.filter((n) => n.archived && !n.deletedAt);
    else if (view === 'trash') list = list.filter((n) => !!n.deletedAt);
    else list = list.filter((n) => !n.deletedAt && !n.archived);
    if (folderId !== 'all') list = list.filter((n) => n.folderId === folderId);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((n) => `${n.title} ${n.plainText} ${n.tags.join(' ')}`.toLowerCase().includes(q));
    return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, view, folderId, query]);

  useEffect(() => {
    if (!editorRef.current || !active) return;
    if (activeNoteId.current === active.id) return;
    activeNoteId.current = active.id;
    editorRef.current.innerHTML = active.content || '<p><br></p>';
  }, [active]);

  useEffect(() => () => { if (saveTimer.current) window.clearTimeout(saveTimer.current); }, []);

  const saveNow = async () => {
    const editor = editorRef.current;
    const noteId = activeNoteId.current;
    if (!editor || !noteId) return;
    const content = editor.innerHTML;
    const plainText = editor.innerText || '';
    await db.notes.update(noteId, { content, plainText, updatedAt: new Date().toISOString() });
    setSaveState('saved');
    window.setTimeout(() => setSaveState('idle'), 1400);
  };

  const onInput = () => {
    setSaveState('saving');
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => void saveNow(), 650);
  };

  const exec = (command: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, value);
    onInput();
  };

  const createNote = async (templateId: string) => {
    const template = TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[5]!;
    const now = new Date().toISOString();
    const note = noteSchema.parse({
      id: uid('note'), title: 'Untitled note', content: template.html, plainText: '',
      subjectId: null, chapterId: null, folderId: folderId === 'all' ? null : folderId,
      tags: [], favorite: false, pinned: false, template: templateId,
      archived: false, deletedAt: null, createdAt: now, updatedAt: now,
    });
    await db.notes.add(note);
    setActiveId(note.id);
    setTemplateOpen(false);
    setView('all');
    toast('Note created', 'success');
  };

  const renameNote = async (title: string) => {
    if (!active) return;
    await db.notes.update(active.id, { title, updatedAt: new Date().toISOString() });
  };

  const createFolder = async () => {
    if (!folderName.trim()) return;
    await db.folders.add(noteFolderSchema.parse({
      id: uid('folder'), name: folderName.trim(), parentId: null, color: 'var(--accent)', order: (folders ?? []).length,
    }));
    setFolderName(''); setFolderOpen(false);
    toast('Folder created', 'success');
  };

  const moveToTrash = async (note: Note) => {
    await db.notes.update(note.id, { deletedAt: new Date().toISOString() });
    if (activeId === note.id) setActiveId(null);
    toast('Note moved to trash', 'info');
  };

  const restore = async (note: Note) => {
    await db.notes.update(note.id, { deletedAt: null });
    toast('Note restored', 'success');
  };

  const toolbar: { icon: IconName; label: string; command: string; value?: string }[] = [
    { icon: 'book', label: 'Heading', command: 'formatBlock', value: 'h2' },
    { icon: 'edit', label: 'Bold', command: 'bold' },
    { icon: 'notes', label: 'Italic', command: 'italic' },
    { icon: 'check', label: 'Underline', command: 'underline' },
    { icon: 'close', label: 'Strikethrough', command: 'strikeThrough' },
    { icon: 'planner', label: 'Bullet list', command: 'insertUnorderedList' },
    { icon: 'focus', label: 'Numbered list', command: 'insertOrderedList' },
  ];

  return (
    <div className="page page--pad">
      <div className="page__header">
        <div>
          <h1 className="page__title">Notes Studio</h1>
          <p className="page__subtitle">A notebook that saves your work and keeps it organized.</p>
        </div>
        <Button variant="primary" icon="plus" onClick={() => setTemplateOpen(true)}>New note</Button>
      </div>

      <div className="notes-layout">
        <div className="notes-sidebar">
          <Tabs
            label="Note views"
            value={view}
            onChange={setView}
            items={[
              { id: 'all', label: 'All' },
              { id: 'bookmarks', label: 'Pinned' },
              { id: 'archive', label: 'Archive' },
              { id: 'trash', label: 'Trash' },
            ]}
          />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes…" aria-label="Search notes" className="u-mt-4" />
          <div className="u-row u-mt-2">
            <Select value={folderId} onChange={(e) => setFolderId(e.target.value)} aria-label="Filter by folder">
              <option value="all">All folders</option>
              {(folders ?? []).map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
            </Select>
            <IconButton label="New folder" icon="folder" onClick={() => setFolderOpen(true)} />
          </div>
          <div className="notes-list u-mt-4">
            {filtered.length === 0 ? <EmptyState icon="notes" title="No notes here" description={view === 'trash' ? 'Deleted notes will appear here.' : 'Create a note to begin.'} /> : filtered.map((note) => (
              <button key={note.id} className={`notes-list__item ${activeId === note.id ? 'is-active' : ''}`} onClick={() => { setActiveId(note.id); activeNoteId.current = null; }}>
                <span className="u-row-between">
                  <strong className="u-truncate">{note.title || 'Untitled note'}</strong>
                  {note.favorite ? <Icon name="sparkle" size={13} /> : null}
                </span>
                <span className="u-caption u-truncate">{note.plainText?.slice(0, 70) || 'Empty note'}</span>
                <span className="u-caption">{new Date(note.updatedAt).toLocaleDateString()}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="notes-editor">
          {active ? (
            <Card className="notes-editor__card">
              <div className="u-row-between u-mb-4">
                <Input
                  value={active.title}
                  onChange={(e) => void renameNote(e.target.value)}
                  aria-label="Note title"
                  className="notes-editor__title"
                />
                <div className="u-row u-gap-1">
                  <span className="u-caption">{saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Saved' : 'Autosave on'}</span>
                  <IconButton label="Pin note" icon="sparkle" active={active.favorite} onClick={() => void db.notes.update(active.id, { favorite: !active.favorite })} />
                  {view === 'trash' ? (
                    <><IconButton label="Restore note" icon="reset" onClick={() => void restore(active)} /><IconButton label="Delete forever" icon="trash" onClick={async () => { await db.notes.delete(active.id); setActiveId(null); toast('Note permanently deleted', 'info'); }} /></>
                  ) : (
                    <IconButton label="Move to trash" icon="trash" onClick={() => void moveToTrash(active)} />
                  )}
                </div>
              </div>
              <div className="notes-toolbar" role="toolbar" aria-label="Text formatting">
                {toolbar.map((item) => (
                  <button key={item.label} title={item.label} aria-label={item.label} onMouseDown={(e) => e.preventDefault()} onClick={() => exec(item.command, item.value)}>
                    <Icon name={item.icon} size={16} />
                  </button>
                ))}
                <button title="Link" aria-label="Insert link" onMouseDown={(e) => e.preventDefault()} onClick={() => { const url = window.prompt('Link address'); if (url) exec('createLink', url); }}>Link</button>
              </div>
              <div
                ref={editorRef}
                className="notes-editor__surface"
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                aria-multiline="true"
                aria-label="Note content"
                onInput={onInput}
                onBlur={() => { if (saveTimer.current) window.clearTimeout(saveTimer.current); void saveNow(); }}
              />
              <div className="u-row-between u-mt-4">
                <span className="u-caption">{active.plainText.trim().split(/\s+/).filter(Boolean).length} words</span>
                <Badge tone="neutral">Last edited {new Date(active.updatedAt).toLocaleString()}</Badge>
              </div>
            </Card>
          ) : (
            <Card><EmptyState icon="notes" title="Select or create a note" description="Your notes are saved automatically as you type." /></Card>
          )}
        </div>
      </div>

      {templateOpen ? (
        <Modal title="Choose a template" onClose={() => setTemplateOpen(false)}>
          <div className="template-grid">
            {TEMPLATES.map((template) => (
              <button key={template.id} className="template-card" onClick={() => void createNote(template.id)}>
                <Icon name="notes" size={20} />
                <strong>{template.label}</strong>
              </button>
            ))}
          </div>
        </Modal>
      ) : null}

      {folderOpen ? (
        <Modal title="New folder" onClose={() => setFolderOpen(false)} footer={<><Button variant="primary" onClick={() => void createFolder()}>Create</Button><Button variant="ghost" onClick={() => setFolderOpen(false)}>Cancel</Button></>}>
          <Field label="Folder name"><Input value={folderName} onChange={(e) => setFolderName(e.target.value)} autoFocus /></Field>
        </Modal>
      ) : null}
    </div>
  );
}
