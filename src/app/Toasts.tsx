import { useToasts } from '../state/toasts';
import { Icon } from '../design/Icon';

export function Toasts() {
  const { toasts, dismiss } = useToasts();
  return (
    <div className="toasts" role="region" aria-label="Notifications">
      {toasts.map((item) => (
        <div key={item.id} className={`toast toast--${item.tone}`} role="status">
          <Icon name={item.tone === 'error' ? 'close' : item.tone === 'success' ? 'check' : 'bell'} size={16} />
          <div className="u-col u-gap-1">
            <strong>{item.title}</strong>
            {item.description ? <span className="u-caption">{item.description}</span> : null}
          </div>
          <button className="icon-btn" aria-label="Dismiss notification" onClick={() => dismiss(item.id)}>
            <Icon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
