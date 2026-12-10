import React, { useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, X } from 'lucide-react';
import { generateVerificationQuestions } from '../services/agentOrchestrator';
import { useApp } from '../context/AppContext';

export default function VerificationModal({ match, lostItem, foundItem, onClose }) {
  const { submitClaim } = useApp();
  const questions = generateVerificationQuestions(lostItem);
  const [answers, setAnswers] = useState(questions.map(() => ''));
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formatted = questions.map((q, idx) => ({
      question: q,
      answer: answers[idx].trim(),
    }));
    submitClaim({
      matchId: match.id,
      lostItemId: lostItem.id,
      foundItemId: foundItem.id,
      answers: formatted,
      notes,
    });
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900">
              Verification Submitted Securely
            </h3>
            <p className="text-sm text-slate-600">
              Your private answers have been encrypted and sent to the Admin Dashboard for
              ownership verification. You will receive a notification once reviewed.
            </p>
            <button
              onClick={onClose}
              className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Private Ownership Verification
                </h3>
                <p className="text-xs text-slate-500">
                  Claiming: <span className="font-semibold text-slate-700">{lostItem.itemName}</span> ({match.score}% Match)
                </p>
              </div>
            </div>

            <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
              <Lock className="h-4 w-4 shrink-0" />
              <span>Your answers are kept private and are only visible to authorized admins.</span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {questions.map((q, idx) => (
                <div key={q}>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {idx + 1}. {q} *
                  </label>
                  <input
                    type="text"
                    required
                    value={answers[idx]}
                    onChange={(e) => {
                      const next = [...answers];
                      next[idx] = e.target.value;
                      setAnswers(next);
                    }}
                    placeholder="Enter private identifying detail..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              ))}

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Additional Proof / Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any serial number, receipt info, or context..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2 text-xs font-bold text-white shadow-md"
                >
                  Submit Private Claim
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
