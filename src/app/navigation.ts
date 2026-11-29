import type { IconName } from '../design/Icon';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: IconName;
  description: string;
}

export const primaryNav: NavItem[] = [
  { id: 'home', label: 'Home', path: '/', icon: 'home', description: 'Your daily command center' },
  { id: 'study', label: 'Study', path: '/study', icon: 'study', description: 'Subjects, chapters and topics' },
  { id: 'notes', label: 'Notes', path: '/notes', icon: 'notes', description: 'Your notebook' },
  { id: 'focus', label: 'Focus', path: '/focus', icon: 'focus', description: 'Protect your attention' },
  { id: 'planner', label: 'Planner', path: '/planner', icon: 'planner', description: 'Calendar, schedule and deadlines' },
  { id: 'ai', label: 'AI Hub', path: '/ai', icon: 'ai', description: 'AI-assisted learning' },
  { id: 'progress', label: 'Progress', path: '/progress', icon: 'progress', description: 'Analytics and honest insights' },
];

export const settingsNav: NavItem = {
  id: 'settings', label: 'Settings', path: '/settings', icon: 'settings', description: 'Profile, appearance and data',
};

export const mobileNav = [primaryNav[0], primaryNav[1], primaryNav[2], primaryNav[3]].filter((item): item is NavItem => !!item);

export const overflowNav = [primaryNav[4], primaryNav[5], primaryNav[6], settingsNav].filter((item): item is NavItem => !!item);

export function navItemForPath(pathname: string): NavItem {
  return [...primaryNav, settingsNav].find((item) => item.path === pathname) ?? primaryNav[0]!;
}
