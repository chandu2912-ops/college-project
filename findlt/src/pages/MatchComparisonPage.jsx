import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import VerificationModal from '../components/VerificationModal';

export default function MatchComparisonPage() {
  const {
    matches,
    items,
    selectedMatchId,
    setSelectedMatchId,
    triggerGlobalMatching,
    claims,
  } = useApp();

  const [verifyOpen, setVerifyOpen] = useState(false);

  const activeMatch =
    matches.find((m) => m.id === selectedMatchId) || matches[0] || null;

  const lostItem = activeMatch
    ? items.find((i) => i.id === activeMatch.lostItemId)
    : null;
  const foundItem = activeMatch
    ? items.find((i) => i.id === activeMatch.foundItemId)
    : null;

  const existingClaim = activeMatch
    ? claims.find((c) => c.matchId === activeMatch.id)
    : null;

  const badgeStyle = (tier) => {
    if (tier === 'excellent') return 'bg-emerald-100 text-emerald-800 ring-emerald-300';
    if (tier === 'strong') return 'bg-blue-100 text-blue-800 ring-blue-300';
    if (tier === 'possible') return 'bg-amber-100 text-amber-800 ring-amber-300';
    return 'bg-slate-100 text-slate-700 ring-slate-300';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            AI Match Comparison
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Side-by-side 7-factor weighted analysis comparing lost and found reports.
          </p>
        </div>

        <button
          onClick={triggerGlobalMatching}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Re-run AI Matching
        </button>
      </div>

      {/* Ranked Match Selector */}
      {matches.length > 0 && (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {matches.slice(0, 8).map((m) => {
            const l = items.find((i) => i.id === m.lostItemId);
            const isSelected = activeMatch?.id === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setSelectedMatchId(m.id)}
                className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/80 ring-2 ring-blue-500/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-display text-sm font-extrabold text-slate-900">
                    {m.score}%
                  </span>
                  <span className="text-[11px] font-semibold text-indigo-600">
                    {m.classification}
                  </span>
                </div>
                <p className="mt-0.5 max-w-[180px] truncate text-xs text-slate-600">
                  {l?.itemName || 'Item Match'}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {!activeMatch || !lostItem || !foundItem ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-14 text-center">
          <Sparkles className="mx-auto mb-3 h-8 w-8 text-indigo-500" />
          <p className="font-display text-lg font-bold text-slate-900">No AI matches available yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Load demo data or report both lost and found items to view side-by-side AI comparisons.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Score Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-6 text-white shadow-lg">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="font-display text-4xl font-extrabold">{activeMatch.score}%</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${badgeStyle(
                    activeMatch.tier
                  )}`}
                >
                  {activeMatch.classification}
                </span>
              </div>
              <p className="max-w-2xl text-xs leading-relaxed text-slate-300">
                {activeMatch.aiExplanation}
              </p>
            </div>

            <div>
              {existingClaim ? (
                <div className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                  Claim Status: {existingClaim.status.toUpperCase()} ({existingClaim.recoveryStatus})
                </div>
              ) : (
                <button
                  onClick={() => setVerifyOpen(true)}
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 px-5 py-3 text-sm font-bold text-white shadow-lg hover:opacity-95"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Verify Ownership
                </button>
              )}
            </div>
          </div>

          {/* Side-by-Side Comparison: LOST ITEM | FOUND ITEM */}
          <div className="grid gap-6 md:grid-cols-2">
            {[
              { label: 'LOST ITEM', item: lostItem, accent: 'border-rose-200 bg-rose-50/40', pill: 'bg-rose-100 text-rose-700' },
              { label: 'FOUND ITEM', item: foundItem, accent: 'border-emerald-200 bg-emerald-50/40', pill: 'bg-emerald-100 text-emerald-700' },
            ].map(({ label, item, accent, pill }) => (
              <div key={label} className={`rounded-3xl border p-6 bg-white shadow-sm`}>
                <div className="mb-4 flex items-center justify-between">
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold tracking-wider ${pill}`}>
                    {label}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{item.category}</span>
                </div>

                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.itemName}
                    className="mb-4 h-48 w-full rounded-2xl object-cover bg-slate-100"
                  />
                ) : (
                  <div className={`mb-4 flex h-48 w-full items-center justify-center rounded-2xl border ${accent} text-xs font-semibold text-slate-400`}>
                    No Image Provided
                  </div>
                )}

                <h2 className="font-display text-xl font-bold text-slate-900">{item.itemName}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>

                <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50 p-3.5 text-xs">
                  <div>
                    <span className="text-slate-400 block">Location</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                      {item.location}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Date & Time</span>
                    <span className="font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Calendar className="h-3.5 w-3.5 text-purple-600" />
                      {item.date} {item.time}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Colour</span>
                    <span className="font-semibold text-slate-800">{item.color || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Brand</span>
                    <span className="font-semibold text-slate-800">{item.brand || 'N/A'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 7-Factor Weighted Breakdown + Reasons */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-slate-900">
                7-Factor Weighted Matching Breakdown
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Image mode: {activeMatch.breakdown.image.mode}
              </p>

              <div className="mt-5 space-y-3.5">
                {[
                  { key: 'image', label: 'Image Similarity (25%)', data: activeMatch.breakdown.image },
                  { key: 'description', label: 'Description Similarity (20%)', data: activeMatch.breakdown.description },
                  { key: 'name', label: 'Item Name Similarity (15%)', data: activeMatch.breakdown.name },
                  { key: 'location', label: 'Location Proximity (15%)', data: activeMatch.breakdown.location },
                  { key: 'category', label: 'Category Match (10%)', data: activeMatch.breakdown.category },
                  { key: 'colorBrand', label: 'Colour & Brand (10%)', data: activeMatch.breakdown.colorBrand },
                  { key: 'time', label: 'Time Proximity (5%)', data: activeMatch.breakdown.time },
                ].map((factor) => (
                  <div key={factor.key}>
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span className="text-slate-700">{factor.label}</span>
                      <span className="text-slate-900">{factor.data.score}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-600 to-purple-600 transition-all duration-500"
                        style={{ width: `${factor.data.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Matching Factors
                </h3>
                <ul className="mt-2.5 space-y-2">
                  {activeMatch.matchingFactors.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h3 className="font-display text-base font-bold text-slate-900">
                  Differences / Gaps
                </h3>
                {activeMatch.differences.length === 0 ? (
                  <p className="mt-2 text-xs text-emerald-600 font-medium">
                    No significant attribute conflicts detected.
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-2">
                    {activeMatch.differences.map((d) => (
                      <li key={d} className="flex items-start gap-2 text-xs text-slate-600">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {verifyOpen && activeMatch && lostItem && foundItem && (
        <VerificationModal
          match={activeMatch}
          lostItem={lostItem}
          foundItem={foundItem}
          onClose={() => setVerifyOpen(false)}
        />
      )}
    </div>
  );
}
