import React, { useMemo, useState } from 'react';
import { Calendar, Filter, MapPin, Search, Sparkles } from 'lucide-react';
import { CATEGORIES } from '../data/demoData';
import { useApp } from '../context/AppContext';

export default function ExplorePage() {
  const { items, matches, openMatchComparison, setActivePage } = useApp();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${item.itemName} ${item.description} ${item.location} ${item.brand} ${item.color}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, typeFilter, categoryFilter, statusFilter, query]);

  const getBestMatchForItem = (itemId) => {
    return matches.find((m) => m.lostItemId === itemId || m.foundItemId === itemId);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Explore Lost & Found Items
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Private contact details are automatically redacted. Verify ownership via AI Match Comparison.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setActivePage('report-lost')}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            + Report Lost
          </button>
          <button
            onClick={() => setActivePage('report-found')}
            className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-bold text-white"
          >
            + Report Found
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-8 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search items, brand, location..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Reports (Lost & Found)</option>
          <option value="lost">Lost Items Only</option>
          <option value="found">Found Items Only</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="matched">Matched</option>
          <option value="recovered">Recovered</option>
        </select>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Filter className="mx-auto mb-3 h-8 w-8 text-slate-400" />
          <p className="font-display text-lg font-bold text-slate-800">No matching items found</p>
          <p className="mt-1 text-sm text-slate-500">Try clearing filters or report a new item.</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const bestMatch = getBestMatchForItem(item.id);
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        item.type === 'lost'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {item.type}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {item.status}
                    </span>
                  </div>

                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.itemName}
                      className="mb-4 h-40 w-full rounded-xl object-cover bg-slate-100"
                    />
                  ) : (
                    <div className="mb-4 flex h-40 w-full items-center justify-center rounded-xl bg-slate-100 text-xs font-semibold text-slate-400">
                      No Image Uploaded
                    </div>
                  )}

                  <h3 className="font-display text-lg font-bold text-slate-900">{item.itemName}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>

                  <div className="mt-3 space-y-1.5 text-xs text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                      <span>{item.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-purple-600" />
                      <span>
                        {item.date} {item.time ? `at ${item.time}` : ''}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  {bestMatch ? (
                    <button
                      onClick={() => openMatchComparison(bestMatch.id)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-2 text-xs font-bold text-white hover:opacity-95"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      View {bestMatch.score}% AI Match
                    </button>
                  ) : (
                    <span className="block text-center text-xs font-medium text-slate-400">
                      Indexed — awaiting AI match
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
