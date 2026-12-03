import React, { useState, useEffect, useCallback } from 'react';
import { Search, Scissors, PlusCircle, History, Package, AlertTriangle } from 'lucide-react';
import CutRollModal from '../components/CutRollModal';

function getLocalDateTimeValue(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}

export default function EmployeePortal() {
  const [tab, setTab] = useState('INVENTORY');
  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [selectedCutProductId, setSelectedCutProductId] = useState('');
  const [historySearch, setHistorySearch] = useState('');
  const [transactionType, setTransactionType] = useState('ALL');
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
    unitCostPerM: '',
    purchaseAt: getLocalDateTimeValue(),
    notes: '',
  });
  const [receiptMsg, setReceiptMsg] = useState({ type: '', text: '' });

  const loadProducts = useCallback(async () => {
    const res = await fetch('/api/inventory/products');
    const data = await res.json();
    if (data.success) {
      setProducts(data.data);
      setReceiptForm((prev) => {
        if (prev.productId || data.data.length === 0) return prev;
        const firstProduct = data.data[0];
        return {
          ...prev,
          productId: firstProduct._id,
          lengthPerRollM: firstProduct.standardRollLengthM,
          unitCostPerM: firstProduct.purchasePricePerM,
        };
      });
    }
  }, []);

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
    const res = await fetch('/api/inventory/transactions?limit=500');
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

  const visibleProducts = products.filter((product) => {
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.sku.toLowerCase().includes(query) ||
      product.manufacturer.toLowerCase().includes(query);
    return matchesSearch && (category === 'ALL' || product.category === category);
  });

  const visibleTransactions = transactions.filter((transaction) => {
    const matchesType = transactionType === 'ALL' || transaction.type === transactionType;
    const query = historySearch.trim().toLowerCase();
    const searchableText = [
      transaction.product?.name,
      transaction.product?.sku,
      transaction.roll?.rollCode,
      transaction.vendor?.name,
      transaction.notes,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return matchesType && (!query || searchableText.includes(query));
  });

  const selectedCutProduct = products.find((product) => product._id === selectedCutProductId);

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
        body: JSON.stringify({
          ...receiptForm,
          purchaseAt: new Date(receiptForm.purchaseAt).toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add stock.');
      setReceiptMsg({ type: 'success', text: data.message });
      setReceiptForm((prev) => ({ ...prev, purchaseAt: getLocalDateTimeValue() }));
      await Promise.all([loadProducts(), loadTransactions()]);
    } catch (err) {
      setReceiptMsg({ type: 'error', text: err.message });
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Package className="h-3.5 w-3.5" />
            Direct Access · No Login Required
          </span>
          <h1 className="mt-3 text-2xl font-bold text-slate-950">Employee Operations Portal</h1>
          <p className="text-sm text-slate-600">
            Check individual roll lengths, receive bulk vendor shipments, and record precision tape cuts.
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => setTab('INVENTORY')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'INVENTORY'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            <Package className="h-4 w-4" />
            Inventory View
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
            onClick={() => setTab('CUT')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === 'CUT'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            <Scissors className="h-4 w-4" />
            Tape Cutting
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
                  {visibleProducts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        {products.length === 0
                          ? 'No inventory products are available yet. An admin must create a product and record stock before rolls can appear here.'
                          : 'No products match your search or category.'}
                      </td>
                    </tr>
                  )}
                  {visibleProducts.map((prod) => (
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

      {tab === 'CUT' && (
        <div className="mt-6 max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Tape Cutting</h2>
            <p className="mt-1 text-sm text-slate-600">
              Select a product, choose an available roll, and preview its remaining length before recording the cut.
            </p>
          </div>
          {products.length === 0 ? (
            <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
              No products are available for cutting yet.
            </p>
          ) : (
            <>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Tape Product
                </label>
                <select
                  value={selectedCutProductId}
                  onChange={(e) => setSelectedCutProductId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
                >
                  <option value="">Select a product</option>
                  {products
                    .filter((product) => product.availableRolls > 0)
                    .map((product) => (
                      <option key={product._id} value={product._id}>
                        {product.sku} — {product.name} ({product.availableRolls} rolls,{' '}
                        {product.totalLengthM.toFixed(2)}m)
                      </option>
                    ))}
                </select>
              </div>
              {products.every((product) => product.availableRolls === 0) ? (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  No available rolls are currently in stock.
                </p>
              ) : null}
              {selectedCutProduct && (
                <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                  Available: <strong>{selectedCutProduct.availableRolls} rolls</strong> ·{' '}
                  <strong>{selectedCutProduct.totalLengthM.toFixed(2)}m</strong>
                </div>
              )}
              <button
                type="button"
                disabled={!selectedCutProduct}
                onClick={() => openCutModal(selectedCutProduct)}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Choose Roll &amp; Enter Cut Length
              </button>
            </>
          )}
        </div>
      )}

      {tab === 'ADD_STOCK' && (
        <>
        {(products.length === 0 || vendors.length === 0) && (
          <p
            role="status"
            className="mt-6 max-w-2xl rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            Add at least one product and vendor in the Admin Portal before recording stock.
          </p>
        )}
        <form
          onSubmit={handleAddStock}
          className={`${products.length === 0 || vendors.length === 0 ? 'mt-4' : 'mt-6'} max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm`}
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
                  unitCostPerM: selected ? selected.purchasePricePerM : '',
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

          <div>
            <label htmlFor="purchase-at" className="mb-1 block text-sm font-medium text-slate-700">
              Purchase Date &amp; Time
            </label>
            <input
              id="purchase-at"
              type="datetime-local"
              required
              value={receiptForm.purchaseAt}
              onChange={(e) => setReceiptForm({ ...receiptForm, purchaseAt: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            <p className="mt-1 text-xs text-slate-500">Recorded in your local time zone.</p>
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
              Purchase Cost per Metre (₹ / m)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={receiptForm.unitCostPerM}
              onChange={(e) =>
                setReceiptForm({ ...receiptForm, unitCostPerM: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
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
            disabled={products.length === 0 || vendors.length === 0}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Add Rolls to Inventory
          </button>
        </form>
        </>
      )}

      {tab === 'HISTORY' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">Search stock history</span>
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search by Roll ID, SKU, product, vendor, or purchase reference..."
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-blue-600 focus:outline-none"
              />
            </label>
            <label>
              <span className="sr-only">Filter stock history by transaction type</span>
              <select
                value={transactionType}
                onChange={(e) => setTransactionType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm sm:w-52"
              >
                <option value="ALL">All Stock Activity</option>
                <option value="RECEIPT">Stock Received</option>
                <option value="CUT">Stock Consumed</option>
                <option value="DAMAGE_ADJUSTMENT">Damaged / Adjusted</option>
              </select>
            </label>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Date &amp; Time</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Product &amp; SKU</th>
                    <th className="px-4 py-3">Roll ID</th>
                    <th className="px-4 py-3">Change</th>
                    <th className="px-4 py-3">Before → After</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visibleTransactions.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                        {transactions.length === 0
                          ? 'No stock transactions have been recorded yet.'
                          : 'No transactions match your search or filter.'}
                      </td>
                    </tr>
                  )}
                  {visibleTransactions.map((tx) => (
                    <tr key={tx._id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(
                          tx.type === 'RECEIPT' ? tx.purchaseAt || tx.createdAt : tx.createdAt
                        ).toLocaleString()}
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
                          {tx.type === 'RECEIPT'
                            ? 'Stock Received'
                            : tx.type === 'CUT'
                            ? 'Stock Consumed'
                            : 'Damaged / Adjusted'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {tx.product?.name || 'Unknown product'}
                        </p>
                        <p className="font-mono text-xs text-slate-500">
                          {tx.product?.sku || 'SKU unavailable'}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {tx.roll?.rollCode || 'Roll unavailable'}
                      </td>
                      <td
                        className={`px-4 py-3 font-semibold ${
                          tx.lengthDeltaM > 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {tx.lengthDeltaM > 0 ? '+' : ''}
                        {Number(tx.lengthDeltaM).toFixed(2)}m
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {Number(tx.remainingAfterM - tx.lengthDeltaM).toFixed(2)}m →{' '}
                        {Number(tx.remainingAfterM).toFixed(2)}m
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        <p>{tx.notes || 'No additional notes'}</p>
                        {tx.vendor?.name && (
                          <p className="mt-1 text-slate-400">Vendor: {tx.vendor.name}</p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
