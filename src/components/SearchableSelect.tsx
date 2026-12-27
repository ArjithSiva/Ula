import { useEffect, useMemo, useRef, useState } from 'preact/hooks';

export interface SearchableOption {
  value: string;
  label: string;
  sublabel?: string;
  searchText?: string;
  badge?: string;
}

interface Props {
  id: string;
  label: string;
  placeholder?: string;
  value?: string;
  options: SearchableOption[];
  onChange: (value: string) => void;
  emptyMessage?: string;
}

export default function SearchableSelect({
  id,
  label,
  placeholder = 'Search districts (English, Tamil, region, HQ)…',
  value,
  options,
  onChange,
  emptyMessage = 'No matching district found.',
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.value === value) ?? null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => {
      const hay = `${o.label} ${o.sublabel ?? ''} ${o.searchText ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [options, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    }
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [open]);

  function pick(opt: SearchableOption) {
    onChange(opt.value);
    setOpen(false);
    setQuery('');
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      setQuery('');
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (filtered.length > 0) {
        setActiveIndex((i) => (i + 1) % filtered.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        return;
      }
      if (filtered.length > 0) {
        setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
      }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (filtered[activeIndex]) {
        pick(filtered[activeIndex]);
      }
    }
  }

  const listboxId = `${id}-listbox`;

  return (
    <div ref={wrapRef} class="sselect-wrap">
      <label for={id} class="sr-only">
        {label}
      </label>
      <div class={`sselect-control ${open ? 'sselect-control-open' : ''}`}>
        <svg
          class="sselect-icon"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          autocomplete="off"
          class="sselect-input"
          placeholder={selected ? `${selected.label}${selected.sublabel ? ` · ${selected.sublabel}` : ''}` : placeholder}
          value={query}
          onFocus={() => setOpen(true)}
          onInput={(e) => {
            setQuery((e.currentTarget as HTMLInputElement).value);
            if (!open) setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        <button
          type="button"
          class="sselect-toggle"
          aria-label={open ? `Close ${label}` : `Open ${label}`}
          onClick={() => {
            setOpen((v) => !v);
            if (!open) inputRef.current?.focus();
          }}
        >
          <svg
            class={`tselect-chevron ${open ? 'tselect-chevron-open' : ''}`}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {open && (
        <ul id={listboxId} role="listbox" aria-label={label} class="sselect-menu">
          {filtered.length === 0 ? (
            <li class="sselect-empty" role="option" aria-disabled="true" aria-selected="false">
              {emptyMessage}
            </li>
          ) : (
            filtered.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isActive = idx === activeIndex;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  class={`sselect-option ${isSelected ? 'sselect-option-selected' : ''} ${isActive ? 'sselect-option-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(opt);
                  }}
                >
                  <div class="sselect-opt-main">
                    <span class="sselect-opt-label">{opt.label}</span>
                    {opt.sublabel && <span class="sselect-opt-sub">{opt.sublabel}</span>}
                  </div>
                  {opt.badge && <span class="sselect-opt-badge">{opt.badge}</span>}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
