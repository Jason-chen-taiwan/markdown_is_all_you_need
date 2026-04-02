import { useState, useRef, useEffect } from 'react';
import { Check, X } from 'lucide-react';

interface InlineSelectProps {
  value: string;
  options: { value: string; label: string }[];
  onSave: (value: string) => Promise<void>;
  renderValue?: (value: string) => React.ReactNode;
}

export function InlineSelect({ value, options, onSave, renderValue }: InlineSelectProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (draft === value) { setEditing(false); return; }
    setSaving(true);
    try {
      await onSave(draft);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <button
        onClick={() => { setDraft(value); setEditing(true); }}
        className="text-left hover:bg-gray-700/50 rounded px-1 -mx-1 transition-colors w-full"
      >
        {renderValue ? renderValue(value) : (
          <span className="text-sm text-gray-200">{options.find(o => o.value === value)?.label ?? value}</span>
        )}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <select
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="flex-1 text-sm bg-gray-700 border border-blue-500 text-gray-200 rounded px-1.5 py-0.5 outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <button
        onClick={handleSave}
        disabled={saving}
        className="text-green-400 hover:text-green-300 p-0.5"
      >
        <Check size={14} />
      </button>
      <button
        onClick={() => setEditing(false)}
        className="text-gray-500 hover:text-gray-300 p-0.5"
      >
        <X size={14} />
      </button>
    </div>
  );
}

interface InlineTextProps {
  value: string;
  placeholder?: string;
  onSave: (value: string) => Promise<void>;
}

export function InlineText({ value, placeholder = '未設定', onSave }: InlineTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const handleSave = async () => {
    if (draft === value) { setEditing(false); return; }
    setSaving(true);
    try {
      await onSave(draft);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <button
        onClick={() => { setDraft(value); setEditing(true); }}
        className="text-left hover:bg-gray-700/50 rounded px-1 -mx-1 transition-colors w-full"
      >
        <span className={`text-sm ${value ? 'text-gray-200' : 'text-gray-500 italic'}`}>
          {value || placeholder}
        </span>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') handleSave();
          if (e.key === 'Escape') setEditing(false);
        }}
        className="flex-1 text-sm bg-gray-700 border border-blue-500 text-gray-200 rounded px-1.5 py-0.5 outline-none"
      />
      <button onClick={handleSave} disabled={saving} className="text-green-400 hover:text-green-300 p-0.5">
        <Check size={14} />
      </button>
      <button onClick={() => setEditing(false)} className="text-gray-500 hover:text-gray-300 p-0.5">
        <X size={14} />
      </button>
    </div>
  );
}
