import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Icon, type IconName } from '../design/Icon';
import { Input } from '../design/primitives';
import { primaryNav, settingsNav } from './navigation';
import { useUI } from '../state/ui';
import { getPreference, setPreferences } from '../data/repositories';

interface Command {
  id: string;
  label: string;
  hint: string;
  icon: IconName;
  run: () => void | Promise<void>;
}

export function CommandPalette() {
  const navigate = useNavigate();
  const open = useUI((state) => state.paletteOpen);
  const setOpen = useUI((state) => state.setPaletteOpen);
  const setQuickCapture = useUI((state) => state.setQuickCaptureOpen);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = useMemo<Command[]>(() => [
    ...primaryNav.map((item) => ({
      id: `nav-${item.id}`, label: `Open ${item.label}`, hint: item.description, icon: item.icon,
      run: () => navigate(item.path),
    })),
    {
      id: 'nav-settings', label: 'Open Settings', hint: settingsNav.description, icon: settingsNav.icon,
      run: () => navigate('/settings'),
    },
    {
      id: 'capture', label: 'Quick capture', hint: 'Create a task or note instantly', icon: 'plus',
      run: () => setQuickCapture(true),
    },
    {
      id: 'theme', label: 'Switch theme', hint: 'Toggle between light and dark', icon: 'moon',
      run: async () => {
        const prefs = await getPreference('default');
        if (!prefs) return;
        const next = prefs.theme === 'dark' ? 'light' : 'dark';
        await setPreferences({ ...prefs, theme: next });
        useUI.getState().setTheme(next);
      },
    },
  ], [navigate, setQuickCapture]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter((cmd) => `${cmd.label} ${cmd.hint}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelected(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => setSelected(0), [query]);

  if (!open) return null;

  const run = async (command: Command | undefined) => {
    if (!command) return;
    setOpen(false);
    await command.run();
  };

  return createPortal(
    <div className="overlay palette-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Command palette">
        <div className="palette__input">
          <Icon name="search" size={18} />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages and commands…"
            aria-label="Search commands"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false);
              if (e.key === 'ArrowDown') { e.preventDefault(); setSelected((i) => Math.min(i + 1, filtered.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSelected((i) => Math.max(i - 1, 0)); }
              if (e.key === 'Enter') { e.preventDefault(); void run(filtered[selected]); }
            }}
          />
          <kbd>ESC</kbd>
        </div>
        <div className="palette__list" role="listbox" aria-label="Commands">
          {filtered.length === 0 ? <div className="u-caption" style={{ padding: 16 }}>No matching commands.</div> : null}
          {filtered.map((cmd, i) => (
            <button
              key={cmd.id}
              role="option"
              aria-selected={i === selected}
              className={`palette__item ${i === selected ? 'is-selected' : ''}`}
              onMouseEnter={() => setSelected(i)}
              onClick={() => void run(cmd)}
            >
              <Icon name={cmd.icon} size={18} />
              <span className="u-col u-gap-1">
                <strong>{cmd.label}</strong>
                <span className="u-caption">{cmd.hint}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="palette__foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> select</span>
          <span><kbd>esc</kbd> close</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
