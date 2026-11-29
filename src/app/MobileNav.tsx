import { useLocation, useNavigate } from 'react-router-dom';
import { LiquidNav } from './LiquidNav';
import { mobileNav, overflowNav } from './navigation';
import { Icon } from '../design/Icon';
import { Drawer } from '../design/primitives';
import { useUI } from '../state/ui';

export function MobileNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const moreOpen = useUI((state) => state.moreOpen);
  const setMoreOpen = useUI((state) => state.setMoreOpen);
  const inOverflow = overflowNav.some((item) => item.path === location.pathname);

  const items = [
    ...mobileNav.map((item) => ({ id: item.id, label: item.label, icon: item.icon })),
    { id: 'more', label: 'More', icon: 'more' as const },
  ];
  const activeId = inOverflow ? 'more' : mobileNav.find((item) => item.path === location.pathname)?.id ?? 'home';

  return (
    <>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <LiquidNav
          items={items}
          activeId={activeId}
          onSelect={(id) => {
            if (id === 'more') setMoreOpen(true);
            else {
              const item = mobileNav.find((entry) => entry.id === id);
              if (item) { navigate(item.path); setMoreOpen(false); }
            }
          }}
          orientation="horizontal"
        />
      </nav>
      {moreOpen ? (
        <Drawer title="More" onClose={() => setMoreOpen(false)}>
          <div className="u-col u-gap-2">
            {overflowNav.map((item) => (
              <button
                key={item.id}
                className="mobile-more__item"
                aria-current={item.path === location.pathname ? 'page' : undefined}
                onClick={() => { navigate(item.path); setMoreOpen(false); }}
              >
                <Icon name={item.icon} size={20} />
                <span className="u-col u-gap-1">
                  <strong>{item.label}</strong>
                  <span className="u-caption">{item.description}</span>
                </span>
              </button>
            ))}
          </div>
        </Drawer>
      ) : null}
    </>
  );
}
