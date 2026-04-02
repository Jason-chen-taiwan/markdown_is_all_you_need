import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, Loader2 } from 'lucide-react';
import { api, type SearchResult } from '@/api/client';

const TYPE_ROUTE: Record<SearchResult['type'], (id: string) => string> = {
  task:      (id) => `/tasks/${id}`,
  epic:      (id) => `/epics/${id}`,
  sprint:    (id) => `/sprints/${id}`,
  component: (id) => `/components/${id}`,
  bug:       (id) => `/bugs/${id}`,
};

const TYPE_BADGE: Record<SearchResult['type'], string> = {
  task:      'bg-blue-800 text-blue-200',
  epic:      'bg-purple-800 text-purple-200',
  sprint:    'bg-green-800 text-green-200',
  component: 'bg-indigo-800 text-indigo-200',
  bug:       'bg-red-800 text-red-200',
};

const TYPE_LABELS: Record<SearchResult['type'], string> = {
  task:      'Task',
  epic:      'Epic',
  sprint:    'Sprint',
  component: '元件',
  bug:       'Bug',
};

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx < 0) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-yellow-500/30 text-yellow-200 rounded px-0.5">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await api.search(query.trim());
        setResults(data);
        setSearched(true);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  // Group results by type
  const grouped = results.reduce<Partial<Record<SearchResult['type'], SearchResult[]>>>((acc, r) => {
    (acc[r.type] ??= []).push(r);
    return acc;
  }, {});

  const typeOrder: SearchResult['type'][] = ['task', 'epic', 'sprint', 'component', 'bug'];

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Search input */}
      <div className="relative mb-8">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜尋任務、Epic、Sprint、元件..."
          className="w-full bg-gray-800 border border-gray-700 focus:border-blue-500 text-gray-200 placeholder-gray-500 rounded-lg pl-11 pr-4 py-3 text-base outline-none transition-colors"
        />
        {loading && (
          <Loader2 size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 animate-spin" />
        )}
      </div>

      {/* Results */}
      {searched && results.length === 0 && !loading && (
        <p className="text-center text-gray-500 text-sm py-12">找不到「{query}」的相關結果</p>
      )}

      {typeOrder.map((type) => {
        const items = grouped[type];
        if (!items?.length) return null;
        return (
          <div key={type} className="mb-6">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-2">
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${TYPE_BADGE[type]}`}>
                {TYPE_LABELS[type]}
              </span>
              <span>{items.length} 筆</span>
            </h3>
            <div className="space-y-1">
              {items.map((r) => (
                <Link
                  key={`${r.type}-${r.id}`}
                  to={TYPE_ROUTE[r.type](r.id)}
                  className="block bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-lg px-4 py-3 transition-colors group"
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-mono text-gray-500">{r.id}</span>
                    {r.status && (
                      <span className="text-xs text-gray-600">{r.status}</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-300 group-hover:text-white font-medium">
                    {highlightMatch(r.title, query)}
                  </p>
                  {r.excerpt && (
                    <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                      ...{highlightMatch(r.excerpt, query)}...
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </div>
        );
      })}

      {!searched && !loading && (
        <div className="text-center py-16 text-gray-600 text-sm">
          輸入關鍵字開始搜尋
        </div>
      )}
    </div>
  );
}
