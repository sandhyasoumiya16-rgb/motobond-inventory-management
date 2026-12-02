import React, { useState, useEffect, useCallback } from 'react';
import { Search, Scissors, PlusCircle, History, Package, AlertTriangle } from 'lucide-react';
import CutRollModal from '../components/CutRollModal';

export default function EmployeePortal() {
  const [tab, setTab] = useState('INVENTORY');
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [expandedProductId, setExpandedProductId] = useState(null);
  const [productRolls, setProductRolls] = useState({});
  const [cutModalData, setCutModalData] = useState(null);
  const [banner, setBanner] = useState('');

  // Add stock form state
  const [receiptForm, setReceiptForm] = useState({
    productId: '',
    vendorId: '',
    rollCount: 1,
    lengthPerRollM: 100,
    notes: '',
  });
  const [receiptMsg, setReceiptMsg] = useState({ type: '', text: '' });

  const loadProducts = useCallback(async () => {
    const params = new URLSearchParams({ search, category });
    const res = await fetch(`/api/inventory/products?${params.toString()}`);
    const data = await res.json();
    if (data.success) {
      setProducts(data.data);
      if (data.data.length > 0 && !receiptForm.productId) {
        setReceiptForm((prev) => ({
          ...prev,
          productId: data.data[0]._id,
          lengthPerRollM: data.data[0].standardRollLengthM,
        }));
      }
    }
  }, [search, category]);

  const loadVendors = useCallback(async () => {
    const res = await fetch('/api/admin/vendors');
    const data = await res.json();
    if (data.success) {
      setVendors(data.data);
      if (data.data.length > 0) {
        setReceiptForm((prev) => ({ ...prev, vendorId: prev.vendorId || data.data[0]._id }));
      }
    }
  }, []);

  const loadTransactions = useCallback(async () => {
    const res = await fetch('/api/inventory/transactions?limit=100');
    const data = await res.json();
    if (data.success) setTransactions(data.data);
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    loadVendors();
    loadTransactions();
  }, [loadVendors, loadTransactions]);

  async function fetchRollsForProduct(productId) {
    const res = await fetch(`/api/inventory/products/${productId}/rolls`);
    const data = await res.json();
    if (data.success) {
      setProductRolls((prev) => ({ ...prev, [productId]: data.data }));
      return data.data;
    }
    return [];
  }

  async function toggleRollsDrawer(productId) {
    if (expandedProductId === productId) {
      setExpandedProductId(null);
      return;
    }
    setExpandedProductId(productId);
    await fetchRollsForProduct(productId);
  }

  async function openCutModal(product) {
    const rolls = await fetchRollsForProduct(product._id);
    if (rolls.length === 0) {
      setBanner(`No available rolls in stock for ${product.sku}.`);
      return;
    }
    setCutModalData({ product, rolls });
  }

  async function handleDamageRoll(rollId, productId) {
    if (!window.confirm('Mark this roll as damaged and exclude it from available inventory?')) return;
    const res = await fetch(`/api/inventory/rolls/${rollId}/damage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes: 'Reported damaged on floor' }),
    });
    const data = await res.json();
    if (data.success) {
      setBanner(data.message);
      await Promise.all([loadProducts(), fetchRollsForProduct(productId), loadTransactions()]);
    }
  }

  async function handleAddStock(e) {
    e.preventDefault();
    setReceiptMsg({ type: '', text: '' });
    try {
      const res = await fetch('/api/inventory/receipts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(receiptForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add stock.');
      setReceiptMsg({ type: 'success', text: data.message });
      await Promise.all([loadProducts(), loadTransactions()]);
    } catch (err) {
      setReceiptMsg({ type: 'error', text: err.message });
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Employee Floor Portal</h1>
          <p className="text-sm text-slate-600">
            Motobond Industries — Roll-level inventory, stock receipts, and precision tape cutting
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab('INVENTORY')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'INVENTORY'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            <Package className="h-4 w-4" />
            Inventory & Cutting
          </button>
          <button
            onClick={() => setTab('ADD_STOCK')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'ADD_STOCK'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            <PlusCircle className="h-4 w-4" />
            Add New Stock
          </button>
          <button
            onClick={() => {
              setTab('HISTORY');
              loadTransactions();
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'HISTORY'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            <History className="h-4 w-4" />
            Stock History
          </button>
        </div>
      </div>

      {banner && (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{banner}</span>
          <button onClick={() => setBanner('')} className="font-bold">
            ✕
          </button>
        </div>
      )}

      {tab === 'INVENTORY' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by tape name, SKU (e.g. MB-TP-001), or manufacturer..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm"
            >
              <option value="ALL">All Categories</option>
              <option value="Exterior Automotive Branding">Exterior Automotive Branding</option>
              <option value="Interior Trim & Badge Mounting">Interior Trim & Badge Mounting</option>
              <option value="High-Temp Masking & Paint">High-Temp Masking & Paint</option>
              <option value="Reflective & Safety Striping">Reflective & Safety Striping</option>
              <option value="NVH & Foam Gasketing">NVH & Foam Gasketing</option>
              <option value="Protective Surface Film">Protective Surface Film</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3.5">SKU / Product</th>
                    <th className="px-4 py-3.5">Spec</th>
                    <th className="px-4 py-3.5">Available Rolls</th>
                    <th className="px-4 py-3.5">Total Length</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((prod) => (
                    <React.Fragment key={prod._id}>
                      <tr className="hover:bg-slate-50/80">
                        <td className="px-4 py-3.5">
                          <span className="font-mono text-xs font-semibold text-blue-600">
                            {prod.sku}
                          </span>
                          <p className="font-semibold text-slate-900">{prod.name}</p>
                          <p className="text-xs text-slate-500">{prod.category}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {prod.widthMm}mm × {prod.thicknessMicrons}µm
                          <span className="block text-slate-400">Std: {prod.standardRollLengthM}m</span>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {prod.availableRolls} rolls
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              prod.isLowStock
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {prod.totalLengthM.toFixed(2)} m
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right space-x-2">
                          <button
                            onClick={() => toggleRollsDrawer(prod._id)}
                            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                          >
                            {expandedProductId === prod._id ? 'Hide Rolls' : 'View Rolls'}
                          </button>
                          <button
                            onClick={() => openCutModal(prod)}
                            disabled={prod.availableRolls === 0}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40"
                          >
                            <Scissors className="h-3.5 w-3.5" />
                            Cut Tape
                          </button>
                        </td>
                      </tr>

                      {expandedProductId === prod._id && (
                        <tr className="bg-slate-50">
                          <td colSpan={5} className="px-6 py-4">
                            <p className="mb-2 text-xs font-bold uppercase text-slate-500">
                              Individual Available Rolls ({(productRolls[prod._id] || []).length})
                            </p>
                            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                              {(productRolls[prod._id] || []).map((r) => (
                                <div
                                  key={r._id}
                                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 text-xs"
                                >
                                  <div>
                                    <p className="font-mono font-bold text-slate-900">{r.rollCode}</p>
                                    <p className="text-slate-500">
                                      Remaining:{' '}
                                      <strong className="text-blue-700">
                                        {r.remainingLengthM.toFixed(2)}m
                                      </strong>{' '}
                                      / {r.initialLengthM}m
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                      Vendor: {r.vendor?.name || 'N/A'}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => handleDamageRoll(r._id, prod._id)}
                                    title="Mark Damaged"
                                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                                  >
                                    <AlertTriangle className="h-4 w-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'ADD_STOCK' && (
        <form
          onSubmit={handleAddStock}
          className="mt-6 max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-900">Record Incoming Roll Stock</h2>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Tape Product</label>
            <select
              value={receiptForm.productId}
              onChange={(e) => {
                const selected = products.find((p) => p._id === e.target.value);
                setReceiptForm({
                  ...receiptForm,
                  productId: e.target.value,
                  lengthPerRollM: selected ? selected.standardRollLengthM : 100,
                });
              }}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            >
              {products.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.sku} — {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Vendor</label>
            <select
              value={receiptForm.vendorId}
              onChange={(e) => setReceiptForm({ ...receiptForm, vendorId: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            >
              {vendors.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Number of Rolls Received
              </label>
              <input
                type="number"
                min="1"
                max="500"
                required
                value={receiptForm.rollCount}
                onChange={(e) => setReceiptForm({ ...receiptForm, rollCount: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Length per Roll (metres)
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={receiptForm.lengthPerRollM}
                onChange={(e) =>
                  setReceiptForm({ ...receiptForm, lengthPerRollM: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              PO / Invoice Reference
            </label>
            <input
              type="text"
              value={receiptForm.notes}
              onChange={(e) => setReceiptForm({ ...receiptForm, notes: e.target.value })}
              placeholder="e.g. PO-2026-8841"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          {receiptMsg.text && (
            <p
              className={`rounded-xl px-3.5 py-2 text-sm ${
                receiptMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {receiptMsg.text}
            </p>
          )}

          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Add Rolls to Inventory
          </button>
        </form>
      )}

      {tab === 'HISTORY' && (
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Product / Roll</th>
                  <th className="px-4 py-3">Change (m)</th>
                  <th className="px-4 py-3">Remaining Roll (m)</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx._id}>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(tx.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          tx.type === 'RECEIPT'
                            ? 'bg-emerald-100 text-emerald-800'
                            : tx.type === 'CUT'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{tx.product?.name}</p>
                      <p className="font-mono text-xs text-slate-500">{tx.roll?.rollCode}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {tx.lengthDeltaM > 0 ? `+${tx.lengthDeltaM}` : tx.lengthDeltaM}m
                    </td>
                    <td className="px-4 py-3 text-slate-700">{tx.remainingAfterM.toFixed(2)}m</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{tx.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {cutModalData && (
        <CutRollModal
          product={cutModalData.product}
          rolls={cutModalData.rolls}
          onClose={() => setCutModalData(null)}
          onSuccess={async (msg) => {
            setBanner(msg);
            await Promise.all([
              loadProducts(),
              fetchRollsForProduct(cutModalData.product._id),
              loadTransactions(),
            ]);
          }}
        />
      )}
    </div>
  );
}
