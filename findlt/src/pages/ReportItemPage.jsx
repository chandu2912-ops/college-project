import React, { useState } from 'react';
import {
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  ImagePlus,
  Lock,
  MapPin,
  Palette,
  Sparkles,
  Tag,
} from 'lucide-react';
import { CAMPUS_LOCATIONS, CATEGORIES } from '../data/demoData';
import { useApp } from '../context/AppContext';

export default function ReportItemPage({ type = 'lost' }) {
  const { submitItemReport, setActivePage, openMatchComparison, currentUser } = useApp();
  const isLost = type === 'lost';

  const [form, setForm] = useState({
    itemName: '',
    category: 'Electronics',
    description: '',
    image: '',
    date: '2026-12-10',
    time: '14:00',
    location: 'College Library',
    color: '',
    brand: '',
    identifyingFeatures: '',
    contactDetails: currentUser?.email || '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('Image must be smaller than 3MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image: String(reader.result || '') }));
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const fillQuickDemo = () => {
    if (isLost) {
      setForm({
        itemName: 'Silver MacBook Pro 14"',
        category: 'Electronics',
        description: 'Space silver MacBook Pro with a blue geometric sticker on the lid.',
        image: '',
        date: '2026-12-10',
        time: '11:30',
        location: 'Engineering Building',
        color: 'Silver',
        brand: 'Apple',
        identifyingFeatures: 'Blue geometric sticker near Apple logo, tiny dent on left corner',
        contactDetails: currentUser?.email || 'student@university.edu',
      });
    } else {
      setForm({
        itemName: 'Apple MacBook Laptop Silver',
        category: 'Electronics',
        description: 'Found a silver Apple MacBook 14-inch with a blue sticker on the top cover.',
        image: '',
        date: '2026-12-10',
        time: '12:05',
        location: 'Engineering Building',
        color: 'Silver',
        brand: 'Apple',
        identifyingFeatures: 'Blue geometric decal on lid, left edge scuff',
        contactDetails: '',
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.itemName.trim() || !form.description.trim() || !form.location.trim()) {
      setError('Please fill in Item Name, Description, and Location.');
      return;
    }
    if (isLost && !form.contactDetails.trim()) {
      setError('Please provide private contact details for recovery coordination.');
      return;
    }

    setSubmitting(true);
    try {
      const { topMatch } = await submitItemReport(form, type);
      if (topMatch && topMatch.score >= 65) {
        openMatchComparison(topMatch.id);
      } else {
        setActivePage('agent');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
              isLost ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isLost ? 'Lost Item Report' : 'Found Item Report'}
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
            {isLost ? 'Report a Lost Item' : 'Report a Found Item'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isLost
              ? 'Submit your item details. Our 7-agent AI pipeline will immediately scan for matching found reports.'
              : 'Help reunite this item with its owner. AI will compare it against active lost reports.'}
          </p>
        </div>

        <button
          type="button"
          onClick={fillQuickDemo}
          className="rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
        >
          Quick Fill Sample
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Tag className="h-3.5 w-3.5 text-blue-600" />
              Item Name *
            </label>
            <input
              type="text"
              required
              value={form.itemName}
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
              placeholder={isLost ? 'e.g. Black Samsung smartphone' : 'e.g. Samsung black phone'}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <FileText className="h-3.5 w-3.5 text-blue-600" />
            Description *
          </label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe appearance, case, contents, or condition..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {/* Image Upload */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <ImagePlus className="h-3.5 w-3.5 text-purple-600" />
            Image Upload (Analyzed by Image Analysis Agent)
          </label>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <label className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center transition hover:border-blue-400 hover:bg-blue-50/40">
              <ImagePlus className="mb-2 h-7 w-7 text-slate-400" />
              <span className="text-xs font-semibold text-slate-700">
                Click to upload JPG, PNG, or WebP (max 3MB)
              </span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
            {form.image && (
              <div className="relative h-28 w-36 shrink-0 overflow-hidden rounded-2xl border border-slate-200">
                <img src={form.image} alt="Preview" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, image: '' })}
                  className="absolute right-1.5 top-1.5 rounded-lg bg-slate-900/75 px-2 py-0.5 text-[10px] font-bold text-white"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Date, Time, Location */}
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Calendar className="h-3.5 w-3.5 text-blue-600" />
              {isLost ? 'Date Lost *' : 'Date Found *'}
            </label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Clock className="h-3.5 w-3.5 text-blue-600" />
              {isLost ? 'Approximate Time' : 'Time Found'}
            </label>
            <input
              type="time"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              {isLost ? 'Location Lost *' : 'Location Found *'}
            </label>
            <input
              list="campus-locations"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. College Library"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
            <datalist id="campus-locations">
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>
        </div>

        {/* Colour & Brand */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Palette className="h-3.5 w-3.5 text-blue-600" />
              Colour
            </label>
            <input
              type="text"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              placeholder="e.g. Black, Navy Blue, Brown"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-700">Brand</label>
            <input
              type="text"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              placeholder="e.g. Samsung, Apple, Fossil"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-slate-700">
            {isLost ? 'Identifying Features' : 'Additional Identifying Features'}
          </label>
          <input
            type="text"
            value={form.identifyingFeatures}
            onChange={(e) => setForm({ ...form, identifyingFeatures: e.target.value })}
            placeholder="Stickers, scratches, engravings, or unique contents..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        {isLost && (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-800">
              <Lock className="h-3.5 w-3.5 text-emerald-600" />
              Private Contact Details * (Never shown publicly)
            </label>
            <input
              type="text"
              required
              value={form.contactDetails}
              onChange={(e) => setForm({ ...form, contactDetails: e.target.value })}
              placeholder="Email or phone number for verified recovery only"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        )}

        {error && (
          <p className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setActivePage('explore')}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Bot className="h-4 w-4 animate-spin" />
                Running 7-Agent AI Matching...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                {isLost ? 'Submit Lost Report & Run AI' : 'Submit Found Report & Match'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
