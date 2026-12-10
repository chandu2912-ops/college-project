import React from 'react';
import {
  CheckCircle2,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function AdminDashboardPage({ onOpenAuth }) {
  const {
    currentUser,
    stats,
    items,
    claims,
    reviewClaim,
    quickLogin,
  } = useApp();

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <Lock className="mx-auto mb-3 h-10 w-10 text-rose-600" />
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Admin Access Required
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Only authorized administrators can review private ownership verification answers and
            approve or reject claims.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              onClick={() => quickLogin('admin')}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              Demo Admin Login
            </button>
            <button
              onClick={() => onOpenAuth('login')}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Governance & Verification
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
            Admin Dashboard
          </h1>
        </div>
      </div>

      {/* 6 Admin KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Total Users', value: stats.totalUsers },
          { label: 'Lost Reports', value: stats.totalLost },
          { label: 'Found Reports', value: stats.totalFound },
          { label: 'AI Matches', value: stats.activeMatches },
          { label: 'Recoveries', value: stats.recoveredCount },
          { label: 'Pending Claims', value: stats.pendingClaims },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="font-display text-2xl font-extrabold text-slate-900">{kpi.value}</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">{kpi.label}</p>
          </div>
        ))}
      </div>

      {/* Ownership Claims Review Queue */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold text-slate-900 mb-4">
          Ownership Verification Claims ({claims.length})
        </h2>

        {claims.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No claims to review.</p>
        ) : (
          <div className="space-y-4">
            {claims.map((claim) => {
              const lostItem = items.find((i) => i.id === claim.lostItemId);
              const foundItem = items.find((i) => i.id === claim.foundItemId);

              return (
                <div
                  key={claim.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-base font-bold text-slate-900">
                          {lostItem?.itemName || claim.lostItemId}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                            claim.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-700'
                              : claim.status === 'rejected'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {claim.status} • {claim.recoveryStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Claimant: <span className="font-semibold">{claim.claimantName}</span> •
                        Matched with: <span className="font-semibold">{foundItem?.itemName}</span>
                      </p>
                    </div>

                    {/* Admin Actions */}
                    <div className="flex flex-wrap gap-2">
                      {claim.status === 'pending' && (
                        <>
                          <button
                            onClick={() => reviewClaim(claim.id, 'approved', 'ready_for_pickup')}
                            className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve Claim
                          </button>
                          <button
                            onClick={() => reviewClaim(claim.id, 'rejected', 'rejected')}
                            className="flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject Claim
                          </button>
                        </>
                      )}
                      {claim.status === 'approved' && claim.recoveryStatus !== 'recovered' && (
                        <button
                          onClick={() => reviewClaim(claim.id, 'approved', 'recovered')}
                          className="flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark as Recovered
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Private Verification Answers (Admin Only) */}
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                        Claimant Private Answers
                      </p>
                      <ul className="space-y-1.5 text-xs">
                        {claim.answers.map((ans) => (
                          <li key={ans.question}>
                            <span className="font-semibold text-slate-700">{ans.question}</span>
                            <p className="text-slate-900">→ {ans.answer}</p>
                          </li>
                        ))}
                      </ul>
                      {claim.notes && (
                        <p className="mt-2 text-xs text-slate-500">Notes: {claim.notes}</p>
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Reference Identifying Clues (On File)
                      </p>
                      <p className="text-xs text-slate-700">
                        <span className="font-semibold">Lost Identifying Features:</span>{' '}
                        {lostItem?.identifyingFeatures || 'N/A'}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-700">
                        <span className="font-semibold">Found Identifying Features:</span>{' '}
                        {foundItem?.identifyingFeatures || 'N/A'}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-500">
                        <span className="font-semibold">Private Contact:</span>{' '}
                        {lostItem?.contactPrivate || 'Protected'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
