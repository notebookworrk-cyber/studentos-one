import { useLocation, useNavigate } from 'react-router-dom';
import { LiquidNav } from './LiquidNav';
import { primaryNav, settingsNav } from './navigation';
import { Icon } from '../design/Icon';
import { useUI } from '../state/ui';
import { useProfile } from '../state/profile';
import { getPreference, setPreferences } from '../data/repositories';

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const collapsed = useUI((state) => state.sidebarCollapsed);
  const toggleSidebar = useUI((state) => state.toggleSidebar);
  const setPaletteOpen = useUI((state) => state.setPaletteOpen);
  const setQuickCaptureOpen = useUI((state) => state.setQuickCaptureOpen);
  const profile = useProfile((state) => state.profile);
  const theme = useUI((state) => state.theme);

  const toggleTheme = async () => {
    const prefs = await getPreference('default');
    if (!prefs) return;
    const next = prefs.theme === 'dark' ? 'light' : 'dark';
    await setPreferences({ ...prefs, theme: next });
    useUI.getState().setTheme(next);
  };

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`} aria-label="Primary navigation">
      <div className="sidebar__head">
        <button className="brand" onClick={() => navigate('/')} aria-label="StudentOS home">
          <span className="brand__mark">S</span>
          {!collapsed && (
            <span className="brand__text">
              <strong>StudentOS</strong>
              <span>ONE</span>
            </span>
          )}
        </button>
        <button className="icon-btn" onClick={toggleSidebar} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          <Icon name={collapsed ? 'chevronRight' : 'chevronLeft'} size={16} />
        </button>
      </div>

      {!collapsed && (
        <button className="sidebar__quick" onClick={() => setQuickCaptureOpen(true)}>
          <Icon name="plus" size={17} />
          <span>Quick capture</span>
          <kbd>Ctrl ⇧ N</kbd>
        </button>
      )}

      <nav className="sidebar__nav" aria-label="Sections">
        <LiquidNav
          items={primaryNav.map(({ id, label, icon }) => ({ id, label, icon }))}
          activeId={primaryNav.find((item) => item.path === location.pathname)?.id ?? 'home'}
          onSelect={(id) => {
            const item = primaryNav.find((entry) => entry.id === id);
            if (item) navigate(item.path);
          }}
          orientation="vertical"
        />
      </nav>

      <div className="sidebar__foot">
        <button className="sidebar__tool" onClick={() => setPaletteOpen(true)} title="Search and commands (Ctrl K)">
          <Icon name="search" size={18} />
          {!collapsed && <span>Search everything</span>}
          {!collapsed && <kbd>Ctrl K</kbd>}
        </button>
        <button className="sidebar__tool" onClick={toggleTheme} title="Toggle theme">
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          {!collapsed && <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>}
        </button>
        <button className="sidebar__tool" onClick={() => navigate(settingsNav.path)} title="Settings">
          <Icon name={settingsNav.icon} size={18} />
          {!collapsed && <span>Settings</span>}
        </button>
        <button className="sidebar__profile" onClick={() => navigate('/settings')} title="Profile">
          <span className="avatar">{(profile?.name ?? 'S').slice(0, 1).toUpperCase()}</span>
          {!collapsed && (
            <span className="u-col u-gap-1">
              <strong>{profile?.name ?? 'Student'}</strong>
              <span className="u-caption">{profile?.academicLevel || 'Personal workspace'}</span>
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
