import { describe, expect, it } from 'vitest';
import { buildPath } from '../src/app/LiquidNav';

describe('liquid navigation geometry', () => {
  it('produces a continuous closed surface', () => {
    const path = buildPath([{ pos: 100, amp: 1, r: 24, h: 13 }], 300, 68, true);
    expect(path.startsWith('M ')).toBe(true);
    expect(path.endsWith('Z')).toBe(true);
    expect(path).toContain('C ');
  });

  it('lifts the surface around the selected item', () => {
    const flat = buildPath([{ pos: 100, amp: 0, r: 24, h: 13 }], 300, 68, true);
    const raised = buildPath([{ pos: 100, amp: 1, r: 24, h: 13 }], 300, 68, true);
    expect(raised).not.toBe(flat);
    expect(raised).toContain('7.00');
  });

  it('supports the vertical sidebar orientation', () => {
    const path = buildPath([{ pos: 120, amp: 1, r: 24, h: 13 }], 76, 400, false);
    expect(path).toContain('C ');
    expect(path.endsWith('Z')).toBe(true);
  });

  it('handles multiple traveling bumps without invalid coordinates', () => {
    const path = buildPath([
      { pos: 40, amp: 0.6, r: 24, h: 13 },
      { pos: 90, amp: 0.9, r: 20, h: 17 },
      { pos: 150, amp: 0.4, r: 24, h: 13 },
    ], 300, 68, true);
    expect(path).not.toContain('NaN');
    expect(path).not.toContain('Infinity');
  });
});
