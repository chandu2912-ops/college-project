import React, { useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Cpu,
  Key,
  Loader2,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { AGENT_DEFINITIONS } from '../services/agentOrchestrator';
import { useApp } from '../context/AppContext';

export default function AutonomousAgentPage() {
  const {
    items,
    agentState,
    executeAgentPipeline,
    geminiApiKey,
    setGeminiApiKey,
    showToast,
  } = useApp();

  const [selectedItemId, setSelectedItemId] = useState(items[0]?.id || '');
  const [keyInput, setKeyInput] = useState(geminiApiKey || '');

  const handleRunAgent = async () => {
    const target = items.find((i) => i.id === selectedItemId) || items[0];
    if (!target) {
      showToast('No items available. Load demo data first.', 'error');
      return;
    }
    await executeAgentPipeline(target, items);
  };

  const handleSaveKey = () => {
    setGeminiApiKey(keyInput.trim());
    showToast(
      keyInput.trim()
        ? 'Gemini API key saved for enhanced report analysis.'
        : 'Cleared Gemini API key — using local fallback engine.',
      'info'
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-purple-500/20 px-3 py-1 text-xs font-bold text-purple-200 ring-1 ring-purple-400/30">
              <Bot className="h-3.5 w-3.5" />
              Multi-Agent Orchestration
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold">
              FindIt AI Autonomous Agent
            </h1>
            <p className="mt-1 max-w-2xl text-xs sm:text-sm text-slate-300">
              Seven coordinated agents execute real matching, Canvas visual feature extraction,
              spatial clustering, security question generation, and recovery workflows in sequence.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="rounded-xl border border-white/20 bg-slate-900 px-3 py-2 text-xs font-semibold text-white focus:outline-none"
            >
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  [{i.type.toUpperCase()}] {i.itemName}
                </option>
              ))}
            </select>

            <button
              onClick={handleRunAgent}
              disabled={agentState.running}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg hover:opacity-95 disabled:opacity-60"
            >
              {agentState.running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Executing Agents...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Run 7-Agent Pipeline
                </>
              )}
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6">
          <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>
              {agentState.running
                ? `Analyzing "${agentState.targetItemName}"...`
                : agentState.progress === 100
                ? `Completed pipeline for "${agentState.targetItemName}"`
                : 'Ready to execute'}
            </span>
            <span>{agentState.progress}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 transition-all duration-300"
              style={{ width: `${agentState.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* 7 Agents Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {AGENT_DEFINITIONS.map((agent, idx) => {
          const status = agentState.statuses[agent.id] || 'idle';
          const isRunning = status === 'running';
          const isDone = status === 'completed';

          return (
            <div
              key={agent.id}
              className={`rounded-2xl border p-5 transition-all ${
                isRunning
                  ? 'border-purple-400 bg-purple-50/70 shadow-md ring-2 ring-purple-500/20'
                  : isDone
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                    isRunning
                      ? 'bg-purple-100 text-purple-700'
                      : isDone
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {isRunning && <Loader2 className="h-3 w-3 animate-spin" />}
                  {isDone && <CheckCircle2 className="h-3 w-3" />}
                  {status}
                </span>
              </div>

              <h3 className="font-display text-base font-bold text-slate-900">{agent.name}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{agent.role}</p>

              <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-slate-100/80 px-2.5 py-1.5 text-[11px] font-medium text-slate-700">
                <Cpu className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                <span className="truncate">{agent.mode}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Logs + Optional Gemini Key */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-slate-950 p-5 text-slate-100 lg:col-span-8">
          <div className="mb-3 flex items-center gap-2 border-b border-white/10 pb-3">
            <Terminal className="h-4 w-4 text-emerald-400" />
            <span className="font-display text-sm font-bold">Live Agent Execution Trace</span>
          </div>
          <div className="max-h-64 space-y-2 overflow-y-auto font-mono text-xs">
            {agentState.logs.length === 0 ? (
              <p className="text-slate-400">
                Click "Run 7-Agent Pipeline" or submit a new item report to observe live execution.
              </p>
            ) : (
              agentState.logs.map((log, i) => (
                <div key={`${log.agentId}-${i}`} className="flex gap-2 leading-relaxed">
                  <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
                  <span className="font-bold text-blue-400 shrink-0">{log.agentId}:</span>
                  <span className={log.status === 'completed' ? 'text-emerald-300' : 'text-purple-300'}>
                    {log.detail}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
          <div className="mb-2 flex items-center gap-2">
            <Key className="h-4 w-4 text-indigo-600" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              Optional Gemini API Mode
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-slate-600">
            FindIt AI works 100% offline with our local weighted engine & Canvas visual extractor.
            Optionally paste a Gemini API key to enable live LLM attribute extraction.
          </p>
          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="AIza... (Optional)"
            className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
          />
          <button
            onClick={handleSaveKey}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Save Engine Mode
          </button>
        </div>
      </div>
    </div>
  );
}
