import React, { useState, useEffect } from 'react';

export default function CutRollModal({ product, rolls = [], onClose, onSuccess }) {
  const [selectedRollId, setSelectedRollId] = useState('');
  const [cutLength, setCutLength] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (rolls.length > 0) {
      setSelectedRollId(rolls[0]._id);
    }
  }, [rolls]);

  const activeRoll = rolls.find((r) => r._id === selectedRollId);
  const numericCut = parseFloat(cutLength);
  const isValidCut =
    activeRoll &&
    !Number.isNaN(numericCut) &&
    numericCut > 0 &&
    numericCut <= activeRoll.remainingLengthM;
  const previewRemaining = isValidCut
    ? (activeRoll.remainingLengthM - numericCut).toFixed(2)
    : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!activeRoll) {
      setError('Please select an available roll.');
      return;
    }
    if (Number.isNaN(numericCut) || numericCut <= 0) {
      setError('Enter a cutting length greater than 0 metres.');
      return;
    }
    if (numericCut > activeRoll.remainingLengthM) {
      setError(
        `Cannot cut ${numericCut}m. Only ${activeRoll.remainingLengthM.toFixed(2)}m left on this roll.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/inventory/cut', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rollId: activeRoll._id,
          cutLengthM: numericCut,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to record cut.');
      onSuccess(data.message);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              {product.sku}
            </p>
            <h3 className="text-lg font-bold text-slate-900">
              Cut Tape Roll — {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Select Available Roll
            </label>
            <select
              value={selectedRollId}
              onChange={(e) => setSelectedRollId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
            >
              {rolls.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.rollCode} — {r.remainingLengthM.toFixed(2)}m remaining (
                  {r.vendor?.name || 'Vendor'})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Cutting Length (metres)
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max={activeRoll ? activeRoll.remainingLengthM : undefined}
              value={cutLength}
              onChange={(e) => setCutLength(e.target.value)}
              placeholder="e.g. 35"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
            />
            {previewRemaining !== null && (
              <p className="mt-1.5 text-xs font-medium text-emerald-700">
                Remaining roll length after cut: <strong>{previewRemaining}m</strong> (roll
                returns to shelf inventory)
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Job / Line Note (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Tier-1 fascia badge batch #42"
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !isValidCut}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
            >
              {submitting ? 'Recording Cut...' : 'Confirm Cut'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
