import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/db';
import { conversationSchema, messageSchema } from '../../data/schema';
import { uid } from '../../lib/id';
import { provider } from './provider';
import { Badge, Button, Card, EmptyState, Textarea } from '../../design/primitives';
import { Icon } from '../../design/Icon';
import { toast } from '../../state/toasts';
import './ai.css';

export function AIHub() {
  const conversations = useLiveQuery(() => db.conversations.toArray(), []);
  const messages = useLiveQuery(() => db.messages.toArray(), []);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const active = useMemo(() => (conversations ?? []).find((c) => c.id === activeId) ?? null, [conversations, activeId]);
  const activeMessages = useMemo(() => (messages ?? []).filter((m) => m.conversationId === active?.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt)), [messages, active]);

  const newChat = async () => {
    const now = new Date().toISOString();
    const chat = conversationSchema.parse({ id: uid('chat'), title: 'New conversation', createdAt: now, updatedAt: now });
    await db.conversations.add(chat);
    setActiveId(chat.id);
  };

  const send = async () => {
    const text = input.trim();
    if (!text || !active) return;
    const now = new Date().toISOString();
    await db.messages.add(messageSchema.parse({
      id: uid('msg'), conversationId: active.id, role: 'user', content: text, context: '', createdAt: now,
    }));
    await db.conversations.update(active.id, { updatedAt: now });
    setInput('');
    setBusy(true);
    try {
      await provider.stream({ prompt: text });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI provider unavailable.';
      await db.messages.add(messageSchema.parse({
        id: uid('msg'), conversationId: active.id, role: 'system', content: message, context: '', createdAt: new Date().toISOString(),
      }));
      toast('AI is not configured', 'info', 'All other StudentOS features work normally.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page page--pad">
      <div className="page__header">
        <div>
          <h1 className="page__title">AI Hub</h1>
          <p className="page__subtitle">AI that works with the context you deliberately give it.</p>
        </div>
        <Button variant="primary" icon="plus" onClick={() => void newChat()}>New chat</Button>
      </div>

      <div className="ai-layout">
        <Card className="ai-chats">
          <h2 className="card__title u-mb-4">Conversations</h2>
          {(conversations ?? []).length === 0 ? <EmptyState icon="ai" title="No conversations" description="Start a chat to see how context works." /> : (
            <div className="u-col u-gap-2">
              {[...(conversations ?? [])].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((chat) => (
                <button key={chat.id} className={`ai-chat ${activeId === chat.id ? 'is-active' : ''}`} onClick={() => setActiveId(chat.id)}>
                  <Icon name="ai" size={16} />
                  <span className="u-truncate u-grow">{chat.title}</span>
                  <span className="u-caption">{new Date(chat.updatedAt).toLocaleDateString()}</span>
                </button>
              ))}
            </div>
          )}
        </Card>

        <Card className="ai-thread">
          {active ? (
            <>
              <div className="u-row-between u-mb-4"><h2 className="card__title">{active.title}</h2><Badge tone="neutral">{activeMessages.length} messages</Badge></div>
              <div className="ai-messages">
                {activeMessages.length === 0 ? (
                  <div className="ai-intro">
                    <Icon name="ai" size={32} />
                    <h3>Context is explicit</h3>
                    <p className="u-secondary">StudentOS never sends your whole workspace to an AI. Select a subject, chapter or note when you want it considered.</p>
                  </div>
                ) : activeMessages.map((message) => (
                  <div key={message.id} className={`ai-message ai-message--${message.role}`}>
                    <strong className="u-caption">{message.role === 'user' ? 'You' : message.role === 'system' ? 'StudentOS' : 'Assistant'}</strong>
                    <p>{message.content}</p>
                  </div>
                ))}
              </div>
              <div className="ai-compose">
                <Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question or paste text to explain…" aria-label="Message" />
                <Button variant="primary" icon="ai" onClick={() => void send()} disabled={busy || !input.trim()}>{busy ? 'Thinking…' : 'Send'}</Button>
              </div>
            </>
          ) : (
            <EmptyState icon="ai" title="Select or start a conversation" description="AI features are optional. The rest of StudentOS works without them." action={<Button variant="primary" onClick={() => void newChat()}>New chat</Button>} />
          )}
        </Card>

        <Card className="ai-status">
          <h2 className="card__title u-mb-4">Provider status</h2>
          <div className="u-col u-gap-3">
            <Badge tone="warning">No provider configured</Badge>
            <p className="u-caption">Your prompts and notes stay local. To enable a provider, a local proxy must hold credentials on the server — secrets are never placed in browser code.</p>
            <div className="u-col u-gap-2 u-caption">
              <div className="u-row u-gap-2"><Icon name="check" size={14} /> Local conversations and history</div>
              <div className="u-row u-gap-2"><Icon name="check" size={14} /> Explicit context selection</div>
              <div className="u-row u-gap-2"><Icon name="check" size={14} /> No invented or fake responses</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
