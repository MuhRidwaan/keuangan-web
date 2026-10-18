'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchableSelectOption {
  value: string;
  label: string;
}

export interface SearchableSelectGroup {
  label: string;
  options: SearchableSelectOption[];
}

interface SearchableSelectProps {
  label?: string;
  error?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  options?: SearchableSelectOption[];
  groups?: SearchableSelectGroup[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
  disabled?: boolean;
}

export function SearchableSelect({
  label,
  error,
  placeholder = 'Pilih...',
  searchPlaceholder = 'Cari...',
  emptyText = 'Tidak ada data',
  options,
  groups,
  value,
  onChange,
  required,
  className,
  disabled,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Normalize to grouped form for unified rendering
  const normalizedGroups: SearchableSelectGroup[] = groups
    ? groups
    : options
    ? [{ label: '', options }]
    : [];

  const filterOption = (opt: SearchableSelectOption) =>
    opt.label.toLowerCase().includes(query.toLowerCase());

  const filteredGroups = normalizedGroups
    .map((g) => ({ ...g, options: g.options.filter(filterOption) }))
    .filter((g) => g.options.length > 0);

  const allFlat = normalizedGroups.flatMap((g) => g.options);
  const selectedOption = allFlat.find((o) => o.value === value);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Focus search input on open
  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
    setQuery('');
  };

  const hasAny = filteredGroups.some((g) => g.options.length > 0);

  return (
    <div className="w-full space-y-1.5 relative" ref={containerRef}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'w-full flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 px-4 py-2.5 text-sm text-left transition-all',
          'focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20',
          !selectedOption && 'text-slate-400',
          className
        )}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown
          className={cn('h-4 w-4 text-slate-400 transition-transform shrink-0 ml-2', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-[calc(100%-0px)] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg shadow-slate-900/10 overflow-hidden">
          {/* Search box */}
          <div className="relative flex items-center border-b border-slate-200 dark:border-slate-800">
            <Search className="absolute left-3 h-3.5 w-3.5 text-slate-400" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent pl-9 pr-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
            />
          </div>

          {/* Options list */}
          <div className="max-h-60 overflow-y-auto py-1">
            {!hasAny ? (
              <div className="px-4 py-6 text-center text-xs text-slate-400">{emptyText}</div>
            ) : (
              filteredGroups.map((group, gi) => (
                <div key={gi}>
                  {group.label && (
                    <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {group.label}
                    </div>
                  )}
                  {group.options.map((opt) => {
                    const isSelected = opt.value === value;
                    return (
                      <button
                        type="button"
                        key={opt.value}
                        onClick={() => handleSelect(opt.value)}
                        className={cn(
                          'w-full flex items-center justify-between px-3 py-2 text-left text-sm transition-colors',
                          isSelected
                            ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        )}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 shrink-0 ml-2" />}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
    </div>
  );
}

SearchableSelect.displayName = 'SearchableSelect';
