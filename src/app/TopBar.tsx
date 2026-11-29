import { useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../design/Icon';
import { IconButton } from '../design/primitives';
import { navItemForPath } from './navigation';
import { useUI } from '../state/ui';
import { useProfile } from '../state/profile';
import { toast } from '../state/toasts';

export function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const item = navItemForPath(location.pathname);
  const setPaletteOpen = useUI((state) => state.setPaletteOpen);
  const profile = useProfile((state) => state.profile);

  return (
    <header className="topbar">
      <div className="topbar__title">
        <Icon name={item.icon} size={18} />
        <div className="u-col u-gap-1">
          <strong>{item.label}</strong>
          <span className="u-caption">{item.description}</span>
        </div>
      </div>
      <div className="topbar__actions">
        <button className="topbar__search" onClick={() => setPaletteOpen(true)}>
          <Icon name="search" size={15} />
          <span>Search anything…</span>
          <kbd>Ctrl K</kbd>
        </button>
        <IconButton
          label="Notifications"
          icon="bell"
          onClick={() => toast('Nothing new right now', 'info', 'Deadline reminders will appear here when configured.')}
        />
        <button className="topbar__avatar" onClick={() => navigate('/settings')} aria-label="Open profile settings">
          {(profile?.name ?? 'S').slice(0, 1).toUpperCase()}
        </button>
      </div>
    </header>
  );
}
