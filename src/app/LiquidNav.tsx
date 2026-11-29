import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon, type IconName } from '../design/Icon';
import './liquid-nav.css';

export interface LiquidNavItem {
  id: string;
  label: string;
  icon: IconName;
}

interface Bump {
  pos: number;
  amp: number;
  r: number;
  h: number;
}

interface Frame {
  pos: number;
  vel: number;
}

interface LiquidNavProps {
  items: LiquidNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

const RADIUS = 24;
const EDGE = 20;
const CORNER = 16;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function buildPath(bumps: Bump[], width: number, height: number, horizontal: boolean): string {
  if (width <= 0 || height <= 0) return '';
  const sorted = [...bumps].sort((a, b) => a.pos - b.pos);
  if (horizontal) {
    const limit = width - CORNER - RADIUS;
    let d = `M ${CORNER} ${EDGE}`;
    for (const bump of sorted) {
      const x = clamp(bump.pos, CORNER + RADIUS, limit);
      const lift = bump.amp * bump.h;
      d += ` L ${(x - bump.r).toFixed(2)} ${EDGE}`;
      d += ` C ${(x - bump.r * 0.62).toFixed(2)} ${(EDGE - lift).toFixed(2)}, ${(x + bump.r * 0.62).toFixed(2)} ${(EDGE - lift).toFixed(2)}, ${(x + bump.r).toFixed(2)} ${EDGE}`;
    }
    d += ` L ${width - CORNER} ${EDGE}`;
    d += ` Q ${width} ${EDGE} ${width} ${EDGE + CORNER}`;
    d += ` L ${width} ${height - CORNER} Q ${width} ${height} ${width - CORNER} ${height}`;
    d += ` L ${CORNER} ${height} Q 0 ${height} 0 ${height - CORNER}`;
    d += ` L 0 ${EDGE + CORNER} Q 0 ${EDGE} ${CORNER} ${EDGE} Z`;
    return d;
  }

  const limit = height - CORNER - RADIUS;
  let d = `M ${EDGE} ${CORNER}`;
  for (const bump of sorted) {
    const y = clamp(bump.pos, CORNER + RADIUS, limit);
    const lift = bump.amp * bump.h;
    d += ` L ${EDGE} ${(y - bump.r).toFixed(2)}`;
    d += ` C ${(EDGE - lift).toFixed(2)} ${(y - bump.r * 0.62).toFixed(2)}, ${(EDGE - lift).toFixed(2)} ${(y + bump.r * 0.62).toFixed(2)}, ${EDGE} ${(y + bump.r).toFixed(2)}`;
  }
  d += ` L ${EDGE} ${height - CORNER} Q ${EDGE} ${height} ${EDGE + CORNER} ${height}`;
  d += ` L ${width - CORNER} ${height} Q ${width} ${height} ${width} ${height - CORNER}`;
  d += ` L ${width} ${EDGE + CORNER} Q ${width} ${EDGE} ${width - CORNER} ${EDGE} Z`;
  return d;
}

export function LiquidNav({ items, activeId, onSelect, orientation = 'horizontal', className = '' }: LiquidNavProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [centers, setCenters] = useState<number[]>([]);
  const [reduced, setReduced] = useState(false);
  const horizontal = orientation === 'horizontal';

  const index = Math.max(0, items.findIndex((item) => item.id === activeId));
  const target = centers[index] ?? 0;
  const posRef = useRef<Frame>({ pos: 0, vel: 0 });
  const [frame, setFrame] = useState<Frame>({ pos: 0, vel: 0 });
  const distanceRef = useRef(1);
  const fromRef = useRef(0);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const rect = root.getBoundingClientRect();
      setSize({ width: rect.width, height: rect.height });
      const next = buttonRefs.current.map((button) => {
        if (!button) return 0;
        return horizontal
          ? button.offsetLeft + button.offsetWidth / 2
          : button.offsetTop + button.offsetHeight / 2;
      });
      setCenters(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    buttonRefs.current.forEach((button) => { if (button) observer.observe(button); });
    return () => observer.disconnect();
  }, [horizontal, items.length]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (centers.length === 0) return;
    fromRef.current = posRef.current.pos;
    distanceRef.current = Math.max(1, Math.abs(target - fromRef.current));
    if (reduced) {
      posRef.current = { pos: target, vel: 0 };
      setFrame({ pos: target, vel: 0 });
      return;
    }
    let raf = 0;
    let last = performance.now();
    const stiffness = 340;
    const damping = 32;
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const current = posRef.current;
      const acceleration = (target - current.pos) * stiffness - current.vel * damping;
      const vel = current.vel + acceleration * dt;
      const pos = current.pos + vel * dt;
      const settled = Math.abs(target - pos) < 0.35 && Math.abs(vel) < 2;
      const next = settled ? { pos: target, vel: 0 } : { pos, vel };
      posRef.current = next;
      setFrame(next);
      if (!settled) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, reduced, centers.length]);

  const travel = clamp(Math.abs(target - frame.pos) / distanceRef.current, 0, 1);
  const activeCenter = centers[index] ?? target;
  fromRef.current = Number.isFinite(fromRef.current) ? fromRef.current : target;

  const bumps: Bump[] = [];
  if (size.width > 0 && size.height > 0 && centers.length > 0) {
    if (travel > 0.02) {
      bumps.push({ pos: fromRef.current, amp: travel, r: RADIUS, h: 13 });
      bumps.push({ pos: target, amp: 1 - travel, r: RADIUS, h: 13 });
      const speed = clamp(Math.abs(frame.vel) / 900, 0, 1);
      bumps.push({ pos: frame.pos, amp: Math.sin(travel * Math.PI) * (0.55 + speed * 0.45), r: RADIUS * 0.82, h: 17 });
    } else {
      bumps.push({ pos: activeCenter, amp: 1, r: RADIUS, h: 13 });
    }
  }

  const path = buildPath(bumps, size.width, size.height, horizontal);
  const dip = reduced ? 0 : Math.sin(travel * Math.PI) * (RADIUS * 0.32);
  const indicatorPos = frame.pos;
  const indicatorStyle = horizontal
    ? { left: indicatorPos, top: EDGE - RADIUS * 0.42 + dip, transform: 'translate(-50%, -50%)' }
    : { left: EDGE - RADIUS * 0.42 + dip, top: indicatorPos, transform: 'translate(-50%, -50%)' };

  return (
    <div ref={rootRef} className={`liquid-nav ${horizontal ? 'liquid-nav--h' : 'liquid-nav--v'} ${className}`}>
      <svg className="liquid-nav__surface" width={size.width} height={size.height} viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
        {path ? <path d={path} fill="var(--surface)" stroke="var(--border)" strokeWidth="1" /> : null}
      </svg>
      {path ? (
        <svg className="liquid-nav__indicator-ring" width={size.width} height={size.height} viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
          <circle
            cx={horizontal ? indicatorPos : EDGE - RADIUS * 0.42 + dip}
            cy={horizontal ? EDGE - RADIUS * 0.42 + dip : indicatorPos}
            r={RADIUS - 3}
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth="2.5"
          />
        </svg>
      ) : null}
      <div className="liquid-nav__items">
        {items.map((item, i) => (
          <button
            key={item.id}
            ref={(node) => { buttonRefs.current[i] = node; }}
            type="button"
            className={`liquid-nav__item ${item.id === activeId ? 'is-active' : ''}`}
            aria-current={item.id === activeId ? 'page' : undefined}
            aria-label={item.label}
            onClick={() => onSelect(item.id)}
            tabIndex={item.id === activeId ? 0 : -1}
          >
            <Icon name={item.icon} size={20} />
            <span className="liquid-nav__label">{item.label}</span>
          </button>
        ))}
      </div>
      {path ? (
        <span className={`liquid-nav__active-icon ${horizontal ? '' : 'liquid-nav__active-icon--v'}`} style={indicatorStyle} aria-hidden="true">
          <Icon name={items[index]?.icon ?? 'home'} size={19} />
        </span>
      ) : null}
    </div>
  );
}
