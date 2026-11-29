export type AccentId = 'violet' | 'blue' | 'green' | 'amber';

const PALETTE: Record<AccentId, { dark: string; light: string; soft: string }> = {
  violet: { dark: '#B98AFF', light: '#8862DB', soft: '#DCC7FF' },
  blue: { dark: '#6EA8FF', light: '#2F72D8', soft: '#BBD5FF' },
  green: { dark: '#84D8AD', light: '#2E9B6B', soft: '#B9E8CE' },
  amber: { dark: '#F1C578', light: '#B67A1F', soft: '#F6DCA8' },
};

function hexToRgb(hex: string): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `${r}, ${g}, ${b}`;
}

export function applyAccent(root: HTMLElement, accent: string, theme: 'dark' | 'light'): void {
  const entry = PALETTE[accent as AccentId] ?? PALETTE.violet;
  const primary = theme === 'dark' ? entry.dark : entry.light;
  const rgb = hexToRgb(primary);
  root.style.setProperty('--accent', primary);
  root.style.setProperty('--accent-soft', entry.soft);
  root.style.setProperty('--accent-tint', `rgba(${rgb}, 0.14)`);
  root.style.setProperty('--accent-tint-strong', `rgba(${rgb}, 0.24)`);
  root.style.setProperty('--accent-contrast', theme === 'dark' ? '#16101F' : '#FFFFFF');
}
