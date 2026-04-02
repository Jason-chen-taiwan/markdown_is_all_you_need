import { X } from 'lucide-react';

// Generate a stable hue from label string
function labelColor(label: string): string {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = label.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 55%, 38%)`;
}

interface LabelBadgeProps {
  label: string;
  onRemove?: () => void;
  size?: 'sm' | 'xs';
}

export function LabelBadge({ label, onRemove, size = 'xs' }: LabelBadgeProps) {
  const bg = labelColor(label);
  const textSize = size === 'sm' ? 'text-xs' : 'text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-medium text-white ${textSize}`}
      style={{ backgroundColor: bg }}
    >
      {label}
      {onRemove && (
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          className="hover:opacity-70 transition-opacity"
          aria-label={`remove ${label}`}
        >
          <X size={9} />
        </button>
      )}
    </span>
  );
}
