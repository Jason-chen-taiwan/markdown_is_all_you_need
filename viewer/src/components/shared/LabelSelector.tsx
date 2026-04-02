import { useEffect, useRef, useState } from 'react';
import { Tag, Plus } from 'lucide-react';
import { api } from '@/api/client';
import { LabelBadge } from './LabelBadge';

interface LabelSelectorProps {
  selected: string[];
  onChange: (labels: string[]) => void;
  placeholder?: string;
}

export function LabelSelector({ selected, onChange, placeholder = '新增標籤...' }: LabelSelectorProps) {
  const [open, setOpen] = useState(false);
  const [allLabels, setAllLabels] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.getTaskLabels().then(setAllLabels).catch(() => {});
  }, []);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const filtered = allLabels.filter(
    (l) => !selected.includes(l) && l.toLowerCase().includes(input.toLowerCase())
  );

  const add = (label: string) => {
    const trimmed = label.trim();
    if (!trimmed || selected.includes(trimmed)) return;
    onChange([...selected, trimmed]);
    setInput('');
    inputRef.current?.focus();
  };

  const remove = (label: string) => {
    onChange(selected.filter((l) => l !== label));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault();
      add(input);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Selected chips + input */}
      <div
        className="flex flex-wrap gap-1 min-h-[28px] items-center cursor-text"
        onClick={() => { setOpen(true); inputRef.current?.focus(); }}
      >
        {selected.map((l) => (
          <LabelBadge key={l} label={l} onRemove={() => remove(l)} />
        ))}
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => { setInput(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={selected.length === 0 ? placeholder : ''}
          className="bg-transparent text-[11px] text-gray-300 outline-none placeholder-gray-600 w-28 min-w-0"
        />
      </div>

      {/* Dropdown */}
      {open && (filtered.length > 0 || input.trim()) && (
        <div className="absolute left-0 top-full mt-1 z-50 w-48 bg-gray-900 border border-gray-700 rounded-lg shadow-xl overflow-hidden">
          {filtered.slice(0, 10).map((l) => (
            <button
              key={l}
              onMouseDown={(e) => { e.preventDefault(); add(l); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-300 hover:bg-gray-800 transition-colors text-left"
            >
              <Tag size={11} className="text-gray-500 shrink-0" />
              {l}
            </button>
          ))}
          {input.trim() && !allLabels.includes(input.trim()) && (
            <button
              onMouseDown={(e) => { e.preventDefault(); add(input); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-blue-400 hover:bg-gray-800 transition-colors border-t border-gray-800 text-left"
            >
              <Plus size={11} className="shrink-0" />
              建立「{input.trim()}」
            </button>
          )}
        </div>
      )}
    </div>
  );
}
