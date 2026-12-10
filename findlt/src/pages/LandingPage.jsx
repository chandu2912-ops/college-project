import React from 'react';
import {
  ArrowRight,
  BellRing,
  Bot,
  CheckCircle2,
  Compass,
  Cpu,
  Database,
  Eye,
  Lock,
  MapPin,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LandingPage({ onOpenAuth }) {
  const {
    currentUser,
    stats,
    matches,
    items,
    setActivePage,
    openMatchComparison,
    loadDemoData,
    resetDemoData,
    triggerGlobalMatching,
  } = useApp();

  const topMatch = matches[0];
  const topLost = topMatch ? items.find((i) => i.id === topMatch.lostItemId) : null;
  const topFound = topMatch ? items.find((i) => i.id === topMatch.foundItemId) : null;

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-purple-600/25 blur-3xl" />

        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1.5 text-xs font-semibold text-blue-200">
              <Sparkles className="h-3.5 w-3.5 text-purple-300" />
              <span>7-Agent Autonomous Lost & Found Intelligence</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Lost Something?{' '}
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                Let AI Find It.
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              An intelligent platform that reconnects lost belongings with their rightful owners
              through AI-powered matching and automated verification.
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => setActivePage('report-lost')}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition hover:scale-[1.02]"
              >
                <PlusCircle className="h-4 w-4" />
                Report Lost Item
              </button>
              <button
                onClick={() => setActivePage('report-found')}
                className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                <Search className="h-4 w-4" />
                Report Found Item
              </button>
              <button
                onClick={() => setActivePage('explore')}
                className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
              >
                <Compass className="h-4 w-4" />
                Explore Items
              </button>
              {!currentUser && (
                <button
                  onClick={() => onOpenAuth('login')}
                  className="text-sm font-semibold text-blue-300 underline-offset-4 hover:underline ml-1"
                >
                  Login / Sign Up →
                </button>
              )}
            </div>

            {/* Judge Demo Controls */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-1">
                Demo Controls:
              </span>
              <button
                onClick={loadDemoData}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-200 hover:bg-white/20"
              >
                <Database className="h-3.5 w-3.5" />
                Load Demo Data
              </button>
              <button
                onClick={() => {
                  triggerGlobalMatching();
                  setActivePage('agent');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-purple-500/20 px-3 py-1.5 text-xs font-semibold text-purple-200 ring-1 ring-purple-400/30 hover:bg-purple-500/30"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Run AI Matching
              </button>
              <button
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/15"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Data
              </button>
            </div>
          </div>

          {/* Right Live AI Match Preview Card */}
          <div className="lg:col-span-5">
            <div className="glass-dark rounded-3xl p-6 shadow-2xl animate-float-slow">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-purple-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-300">
                    Live AI Match Detection
                  </span>
                </div>
                {topMatch && (
                  <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                    {topMatch.score}% {topMatch.classification}
                  </span>
                )}
              </div>

              {topMatch && topLost && topFound ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                      <span className="text-[10px] font-bold uppercase text-rose-300">Lost Item</span>
                      <img
                        src={topLost.image}
                        alt={topLost.itemName}
                        className="my-2 h-20 w-full rounded-xl object-cover bg-slate-900"
                      />
                      <p className="truncate text-xs font-bold text-white">{topLost.itemName}</p>
                      <p className="text-[11px] text-slate-400">{topLost.location}</p>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                      <span className="text-[10px] font-bold uppercase text-emerald-300">Found Item</span>
                      <img
                        src={topFound.image}
                        alt={topFound.itemName}
                        className="my-2 h-20 w-full rounded-xl object-cover bg-slate-900"
                      />
                      <p className="truncate text-xs font-bold text-white">{topFound.itemName}</p>
                      <p className="text-[11px] text-slate-400">{topFound.location}</p>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-300">
                    {topMatch.aiExplanation}
                  </p>

                  <button
                    onClick={() => openMatchComparison(topMatch.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 py-2.5 text-xs font-bold text-white hover:opacity-95"
                  >
                    Inspect Side-by-Side Comparison
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <p className="py-8 text-center text-sm text-slate-400">
                  Load demo data or report an item to see live AI matching.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Bar */}
      <section className="mx-auto -mt-28 max-w-6xl px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Total Lost Items', value: stats.totalLost, color: 'from-rose-500 to-orange-500' },
            { label: 'Total Found Items', value: stats.totalFound, color: 'from-blue-600 to-cyan-500' },
            { label: 'Successful Recoveries', value: stats.recoveredCount, color: 'from-emerald-500 to-teal-500' },
            { label: 'Active AI Matches', value: stats.activeMatches, color: 'from-purple-600 to-indigo-600' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="glass-card rounded-2xl p-5 shadow-lg shadow-slate-900/5 transition hover:-translate-y-0.5"
            >
              <div className={`mb-2 h-1.5 w-10 rounded-full bg-gradient-to-r ${stat.color}`} />
              <p className="font-display text-3xl font-extrabold text-slate-900">{stat.value}</p>
              <p className="mt-1 text-xs font-semibold text-slate-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            How It Works
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
            From Lost Report to Verified Recovery in Minutes
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Report Item & Photo',
              desc: 'Submit lost or found details, location, timestamp, and upload an image.',
              icon: PlusCircle,
            },
            {
              step: '02',
              title: '7-Agent AI Analysis',
              desc: 'Autonomous agents extract visual, textual, and spatial proximity signals.',
              icon: Bot,
            },
            {
              step: '03',
              title: 'Weighted Match Score',
              desc: 'Our 7-factor engine ranks matches and alerts owners when confidence ≥ 65%.',
              icon: Cpu,
            },
            {
              step: '04',
              title: 'Private Verification',
              desc: 'Owners answer private security questions; admins approve safe handoff.',
              icon: ShieldCheck,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-slate-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Features Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 p-8 text-white sm:p-12">
          <div className="mb-10 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-purple-400">
              Platform Capabilities
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold">
              Built Like a Production AI Startup
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Zap,
                title: '7-Factor Weighted Matching',
                desc: 'Combines Image (25%), Description (20%), Name (15%), Location (15%), Category (10%), Color/Brand (10%), and Time (5%).',
              },
              {
                icon: Eye,
                title: 'Modular Visual Analysis',
                desc: 'Uses HTML5 Canvas pixel-color sampling locally with an optional Gemini Vision API hook—zero paid keys required.',
              },
              {
                icon: MapPin,
                title: 'Location Intelligence',
                desc: 'Understands campus & venue proximity clusters (e.g. College Library ↔ Quiet Study Hall).',
              },
              {
                icon: Lock,
                title: 'Private Ownership Verification',
                desc: 'Verification answers stay hidden from the public and are reviewed solely by authorized admins.',
              },
              {
                icon: BellRing,
                title: 'Automated Match Alerts',
                desc: 'Instant notification bell alerts whenever a new report crosses the Strong Match threshold.',
              },
              {
                icon: CheckCircle2,
                title: 'Admin Governance Dashboard',
                desc: 'Review claims, approve or reject ownership, and track item recovery status end-to-end.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:bg-white/10"
                >
                  <Icon className="mb-3 h-6 w-6 text-blue-400" />
                  <h3 className="font-display text-base font-bold">{feat.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Us */}
      <section className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">About Us</span>
        <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
          Reconnecting Communities with Trust & Intelligence
        </h2>
        <p className="mt-4 text-base leading-relaxed text-slate-600">
          FindIt AI was engineered to replace chaotic campus bulletin boards and unverified social
          posts with a structured, privacy-preserving AI recovery pipeline. Every report is
          automatically analyzed, matched, and verified before any personal contact details are
          shared.
        </p>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            <span className="font-display font-bold text-slate-900">FindIt AI</span>
            <span className="text-xs text-slate-500">— Lost Something? Let AI Find It.</span>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
            <button onClick={() => setActivePage('explore')} className="hover:text-indigo-600">
              Explore Items
            </button>
            <button onClick={() => setActivePage('report-lost')} className="hover:text-indigo-600">
              Report Lost
            </button>
            <button onClick={() => setActivePage('report-found')} className="hover:text-indigo-600">
              Report Found
            </button>
            <button onClick={() => setActivePage('agent')} className="hover:text-indigo-600">
              Autonomous Agent
            </button>
            <button onClick={() => setActivePage('dashboard')} className="hover:text-indigo-600">
              Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
