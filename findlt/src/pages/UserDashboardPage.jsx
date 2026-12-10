import React, { useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Search,
  Sparkles,
  User,
} from 'lucide-react';
import { CATEGORIES } from '../data/demoData';
import { useApp } from '../context/AppContext';

export default function UserDashboardPage({ onOpenAuth }) {
  const {
    currentUser,
    items,
    matches,
    claims,
    notifications,
    openMatchComparison,
    setActivePage,
    markNotificationRead,
  } = useApp();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tab, setTab] = useState('lost');

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <User className="mx-auto mb-3 h-10 w-10 text-indigo-600" />
          <h2 className="font-display text-2xl font-bold text-slate-900">Sign in to View Dashboard</h2>
          <p className="mt-2 text-sm text-slate-600">
            Access your reported items, AI matches, pending claims, and recovery notifications.
          </p>
          <button
            onClick={() => onOpenAuth('login')}
            className="mt-5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2.5 text-sm font-bold text-white"
          >
            Login / Demo Access
          </button>
        </div>
      </div>
    );
  }

  const myLostItems = items.filter((i) => i.type === 'lost' && i.userId === currentUser.id);
  const myFoundItems = items.filter((i) => i.type === 'found' && i.userId === currentUser.id);
  const myItemIds = new Set([...myLostItems, ...myFoundItems].map((i) => i.id));
  const myMatches = matches.filter(
    (m) => (myItemIds.has(m.lostItemId) || myItemIds.has(m.foundItemId)) && m.score >= 50
  );
  const myClaims = claims.filter((c) => c.claimantId === currentUser.id);
  const myRecovered = items.filter(
    (i) => i.userId === currentUser.id && i.status === 'recovered'
  );
  const myNotifications = notifications.filter((n) => n.userId === currentUser.id);

  const filterList = (list) =>
    list.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        if (!`${item.itemName} ${item.location} ${item.description}`.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });

  const filteredLost = useMemo(() => filterList(myLostItems), [myLostItems, categoryFilter, statusFilter, query]);
  const filteredFound = useMemo(() => filterList(myFoundItems), [myFoundItems, categoryFilter, statusFilter, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* User Profile Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-slate-900 to-blue-950 p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 font-display text-xl font-extrabold">
            {currentUser.avatar}
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold">{currentUser.name}</h1>
            <p className="text-xs text-slate-300">
              {currentUser.email} • {currentUser.department}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActivePage('report-lost')}
            className="rounded-xl bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
          >
            + Report Lost
          </button>
          <button
            onClick={() => setActivePage('report-found')}
            className="rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 px-4 py-2 text-xs font-bold text-white"
          >
            + Report Found
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { id: 'lost', label: 'My Lost Items', count: myLostItems.length },
          { id: 'found', label: 'My Found Items', count: myFoundItems.length },
          { id: 'matches', label: 'Potential Matches', count: myMatches.length },
          { id: 'claims', label: 'Pending Claims', count: myClaims.filter((c) => c.status === 'pending').length },
          { id: 'recovered', label: 'Recovered Items', count: myRecovered.length },
          { id: 'notifications', label: 'Notifications', count: myNotifications.length },
        ].map((card) => (
          <button
            key={card.id}
            onClick={() => setTab(card.id)}
            className={`rounded-2xl border p-4 text-left transition ${
              tab === card.id
                ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <p className="font-display text-2xl font-extrabold text-slate-900">{card.count}</p>
            <p className="mt-1 text-xs font-semibold text-slate-600">{card.label}</p>
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      {(tab === 'lost' || tab === 'found') && (
        <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your items..."
              className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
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
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="matched">Matched</option>
            <option value="recovered">Recovered</option>
          </select>
        </div>
      )}

      {/* Tab Content */}
      {(tab === 'lost' || tab === 'found') && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(tab === 'lost' ? filteredLost : filteredFound).map((item) => (
            <div key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-2 flex justify-between text-xs">
                <span className="font-bold uppercase text-indigo-600">{item.category}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                  {item.status}
                </span>
              </div>
              <h3 className="font-display text-base font-bold text-slate-900">{item.itemName}</h3>
              <p className="mt-1 text-xs text-slate-600 line-clamp-2">{item.description}</p>
              <p className="mt-3 text-xs text-slate-500">
                {item.location} • {item.date}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === 'matches' && (
        <div className="space-y-3">
          {myMatches.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
              No potential matches for your items yet.
            </p>
          ) : (
            myMatches.map((m) => {
              const l = items.find((i) => i.id === m.lostItemId);
              const f = items.find((i) => i.id === m.foundItemId);
              return (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-extrabold text-blue-700">
                        {m.score}% {m.classification}
                      </span>
                      <span className="text-xs text-slate-500">{l?.location}</span>
                    </div>
                    <p className="mt-1 font-display text-base font-bold text-slate-900">
                      {l?.itemName} ↔ {f?.itemName}
                    </p>
                  </div>
                  <button
                    onClick={() => openMatchComparison(m.id)}
                    className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-xs font-bold text-white"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Compare & Verify
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'claims' && (
        <div className="space-y-3">
          {myClaims.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500">
              No claims submitted yet.
            </p>
          ) : (
            myClaims.map((c) => {
              const l = items.find((i) => i.id === c.lostItemId);
              return (
                <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      {l?.itemName || c.lostItemId}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                      <Clock className="h-3.5 w-3.5" />
                      {c.status.toUpperCase()} • {c.recoveryStatus}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'recovered' && (
        <div className="grid gap-4 md:grid-cols-2">
          {myRecovered.length === 0 ? (
            <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 col-span-2">
              No recovered items yet.
            </p>
          ) : (
            myRecovered.map((item) => (
              <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0" />
                <div>
                  <h3 className="font-display text-base font-bold text-slate-900">{item.itemName}</h3>
                  <p className="text-xs text-slate-600">{item.location} • {item.date}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-3">
          {myNotifications.map((n) => (
            <div
              key={n.id}
              onClick={() => {
                markNotificationRead(n.id);
                if (n.matchId) openMatchComparison(n.matchId);
              }}
              className={`cursor-pointer rounded-2xl border p-4 ${
                n.read ? 'border-slate-200 bg-white' : 'border-blue-200 bg-blue-50/60'
              }`}
            >
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-bold text-slate-900">{n.title}</span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
