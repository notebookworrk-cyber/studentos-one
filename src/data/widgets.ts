import { db } from './db';

export interface HomeLayout {
  hidden: string[];
  order: string[];
}

export const DEFAULT_HOME_LAYOUT: HomeLayout = {
  hidden: [],
  order: ['overview', 'plan', 'next', 'upcoming', 'notes'],
};

export async function getHomeLayout(): Promise<HomeLayout> {
  const row = await db.meta.get('home.layout');
  if (!row) return DEFAULT_HOME_LAYOUT;
  try {
    const parsed = JSON.parse(row.value) as Partial<HomeLayout>;
    return {
      hidden: Array.isArray(parsed.hidden) ? parsed.hidden : [],
      order: Array.isArray(parsed.order) ? parsed.order : DEFAULT_HOME_LAYOUT.order,
    };
  } catch {
    return DEFAULT_HOME_LAYOUT;
  }
}

export async function setHomeLayout(layout: HomeLayout): Promise<void> {
  await db.meta.put({ key: 'home.layout', value: JSON.stringify(layout) });
}
