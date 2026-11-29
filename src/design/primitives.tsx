import { forwardRef, useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon, type IconName } from './Icon';
import './primitives.css';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: IconName;
  loading?: boolean;
};

export function Button({ variant = 'default', size = 'md', icon, loading, children, className = '', disabled, ...rest }: ButtonProps) {
  return (
    <button className={`btn btn--${variant} ${size !== 'md' ? `btn--${size}` : ''} ${className}`} disabled={disabled || loading} {...rest}>
      {loading ? <span className="u-mono">…</span> : icon ? <Icon name={icon} size={16} /> : null}
      {children}
    </button>
  );
}

export function IconButton({ label, icon, active, className = '', ...rest }: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { label: string; icon: IconName; active?: boolean }) {
  return (
    <button className={`icon-btn ${active ? 'icon-btn--active' : ''} ${className}`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={18} />
    </button>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field__label">{label}</span>
      {children}
      {error ? <span className="field__error" role="alert">{error}</span> : hint ? <span className="field__hint">{hint}</span> : null}
    </label>
  );
}

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(props, ref) {
  return <input className="input" ref={ref} {...props} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(props, ref) {
  return <textarea className="textarea" ref={ref} {...props} />;
});

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className="select" {...props} />;
}

export function Checkbox({ label, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  return (
    <label className="checkbox" htmlFor={id}>
      <input id={id} type="checkbox" {...rest} />
      <span className="checkbox__box"><Icon name="check" size={12} /></span>
      <span>{label}</span>
    </label>
  );
}

export function Switch({ label, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  return (
    <label className="switch" htmlFor={id}>
      <input id={id} type="checkbox" role="switch" {...rest} />
      <span className="switch__track"><span className="switch__thumb" /></span>
      <span>{label}</span>
    </label>
  );
}

export function Badge({ tone = 'default', children }: { tone?: 'default' | 'neutral' | 'success' | 'warning' | 'danger'; children: ReactNode }) {
  return <span className={`badge ${tone !== 'default' ? `badge--${tone}` : ''}`}>{children}</span>;
}

export function Card({ children, flat, className = '', ...rest }: React.HTMLAttributes<HTMLDivElement> & { flat?: boolean }) {
  return <div className={`card ${flat ? 'card--flat' : ''} ${className}`} {...rest}>{children}</div>;
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label={label}>
      <div className="progress__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ProgressRing({ value, size = 96, stroke = 7, children }: { value: number; size?: number; stroke?: number; children?: ReactNode }) {
  const pct = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: '0 0 auto' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div>
    </div>
  );
}

export function Tabs<T extends string>({ items, value, onChange, label }: { items: { id: T; label: string }[]; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div className="tabs" role="tablist" aria-label={label}>
      {items.map((item) => (
        <button key={item.id} className="tab" role="tab" aria-selected={value === item.id} onClick={() => onChange(item.id)}>{item.label}</button>
      ))}
    </div>
  );
}

function useDialog(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button, input, textarea, select, a[href]')?.focus();
    return () => { document.removeEventListener('keydown', onKey); previous?.focus(); };
  }, [onClose]);
  return ref;
}

export function Modal({ title, onClose, children, wide, footer }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  const ref = useDialog(onClose);
  return createPortal(
    <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`modal ${wide ? 'modal--wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="modal__head">
          <h2 className="modal__title">{title}</h2>
          <IconButton label="Close" icon="close" onClick={onClose} />
        </div>
        {children}
        {footer ? <div className="u-row u-gap-2 u-mt-6">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}

export function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useDialog(onClose);
  return createPortal(
    <div className="overlay drawer-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="drawer" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="modal__head">
          <h2 className="modal__title">{title}</h2>
          <IconButton label="Close" icon="close" onClick={onClose} />
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Tooltip({ label, children }: { label: string; children: ReactNode }) {
  return <span className="tooltip">{children}<span className="tooltip__bubble" role="tooltip">{label}</span></span>;
}

export function Skeleton({ variant = 'line', width }: { variant?: 'line' | 'title' | 'card'; width?: number }) {
  return <div className={`skeleton skeleton--${variant}`} style={width ? { width } : undefined} aria-hidden="true" />;
}

export function EmptyState({ icon = 'sparkle', title, description, action }: { icon?: IconName; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="empty__icon"><Icon name={icon} size={24} /></span>
      <span className="empty__title">{title}</span>
      {description ? <span className="u-caption" style={{ maxWidth: 360 }}>{description}</span> : null}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="error-state" role="alert">
      <strong>Something went wrong.</strong>
      <div className="u-caption" style={{ color: 'inherit', marginTop: 4 }}>{message}</div>
      {onRetry ? <Button size="sm" variant="ghost" onClick={onRetry} className="u-mt-2">Try again</Button> : null}
    </div>
  );
}
