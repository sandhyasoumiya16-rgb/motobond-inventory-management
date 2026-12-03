import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, Plus, Building2, Layers, TrendingUp } from 'lucide-react';

export default function AdminPortal() {
  const [tab, setTab] = useState('DASHBOARD');
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [selectedVendorHistory, setSelectedVendorHistory] = useState([]);
  const [selectedVendorName, setSelectedVendorName] = useState('');

  const [newProduct, setNewProduct] = useState({
    sku: '',
    name: '',
    category: 'Exterior Automotive Branding',
    widthMm: 12,
    thicknessMicrons: 1100,
    manufacturer: 'Motobond Spec-Line',
    standardRollLengthM: 100,
    purchasePricePerM: 30,
    sellingPricePerM: 50,
    minStockLengthM: 150,
  });

  const [newVendor, setNewVendor] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    gstOrTaxId: '',
    address: '',
  });

  const loadAll = useCallback(async () => {
    const [dashRes, prodRes, vendRes] = await Promise.all([
      fetch('/api/admin/dashboard'),
      fetch('/api/inventory/products?includeInactive=true'),
      fetch('/api/admin/vendors'),
    ]);
    const [dashData, prodData, vendData] = await Promise.all([
      dashRes.json(),
      prodRes.json(),
      vendRes.json(),
    ]);
    if (dashData.success) setStats(dashData.data);
    if (prodData.success) setProducts(prodData.data);
    if (vendData.success) setVendors(vendData.data);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const categoryValueMap = new Map();
  products
    .filter((product) => product.isActive)
    .forEach((product) => {
      const current = categoryValueMap.get(product.category) || {
        category: product.category,
        value: 0,
        lengthM: 0,
        products: 0,
      };
      current.value += product.totalValue || 0;
      current.lengthM += product.totalLengthM || 0;
      current.products += 1;
      categoryValueMap.set(product.category, current);
    });
  const categoryValueData = Array.from(categoryValueMap.values()).sort(
    (a, b) => b.value - a.value
  );
  const maxCategoryValue = Math.max(...categoryValueData.map((item) => item.value), 1);
  const healthyProducts = stats
    ? Math.max(stats.totalProducts - stats.lowStockCount, 0)
    : 0;
  const healthyRatio = stats && stats.totalProducts > 0
    ? healthyProducts / stats.totalProducts
    : 0;
  const healthCircleLength = 2 * Math.PI * 44;
  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

async function handleCreateProduct(e) {
  
    e.preventDefault();
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct),
    });
    const data = await res.json();
    if (data.success) {
      setNewProduct({ ...newProduct, sku: '', name: '' });
      loadAll();
    } else {
      alert(data.message);
    }
  }
  async function handleUpdateProduct(e) {
  e.preventDefault();

  try {
    const res = await fetch(`/api/admin/products/${editingProduct._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingProduct),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      alert(data.message || 'Unable to update product.');
      return;
    }

    alert('Product updated successfully.');
    setEditingProduct(null);
    loadAll();
  } catch (error) {
    alert('Error updating product. Please try again.');
  }
}
  async function handleToggleProduct(id) {
    await fetch(`/api/admin/products/${id}/toggle-active`, { method: 'PATCH' });
    loadAll();
  }

  async function handleCreateVendor(e) {
    e.preventDefault();
    const res = await fetch('/api/admin/vendors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newVendor),
    });
    const data = await res.json();
    if (data.success) {
      setNewVendor({
        name: '',
        contactPerson: '',
        email: '',
        phone: '',
        gstOrTaxId: '',
        address: '',
      });
      loadAll();
    } else {
      alert(data.message);
    }
  }

  async function viewVendorHistory(vendor) {
    setSelectedVendorName(vendor.name);
    const res = await fetch(`/api/admin/vendors/${vendor._id}/history`);
    const data = await res.json();
    if (data.success) setSelectedVendorHistory(data.data);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Admin Control Center</h1>
          <p className="text-sm text-slate-600">
            Motobond Industries — Inventory valuation, SKU catalog, vendor procurement & alerts
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['DASHBOARD', 'PRODUCTS', 'VENDORS'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                tab === t
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              {t === 'DASHBOARD' ? 'Dashboard & Alerts' : t === 'PRODUCTS' ? 'Products' : 'Vendors'}
            </button>
          ))}
        </div>
      </div>

      {tab === 'DASHBOARD' && stats && (
        <div className="mt-6 space-y-8">
          {stats.totalProducts === 0 && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-5 text-sm text-blue-900"
            >
              <div>
                <p className="font-semibold">No inventory has been added yet.</p>
                <p className="mt-1">
                  Create a product SKU, then record incoming stock from the Employee Portal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('PRODUCTS')}
                className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-500"
              >
                Add your first product
              </button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-slate-500">Active Products</p>
              <p className="mt-2 text-3xl font-bold text-slate-950">{stats.totalProducts}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-slate-500">Available Rolls</p>
              <p className="mt-2 text-3xl font-bold text-slate-950">{stats.totalAvailableRolls}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-slate-500">Total Length</p>
              <p className="mt-2 text-3xl font-bold text-blue-600">
                {stats.totalInventoryLengthM.toLocaleString()} m
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase text-slate-500">Inventory Valuation</p>
              <p className="mt-2 text-3xl font-bold text-emerald-700">
                ₹{stats.totalInventoryValue.toLocaleString()}
              </p>
            </div>
          </div>

          <section className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                    Inventory Analytics
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    Value by Tape Category
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Current available stock, grouped by product category
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 px-3 py-2 text-right">
                  <p className="text-[11px] font-semibold uppercase text-blue-700">
                    On-hand valuation
                  </p>
                  <p className="text-sm font-bold text-blue-950">
                    {formatCurrency(stats.totalInventoryValue)}
                  </p>
                </div>
              </div>

              {categoryValueData.length === 0 ? (
                <p className="mt-6 rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
                  Category valuation will appear after products are added.
                </p>
              ) : (
                <div className="mt-6 space-y-5">
                  {categoryValueData.map((item) => (
                    <div key={item.category}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {item.category}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {item.products} SKUs ·{' '}
                            {item.lengthM.toLocaleString('en-IN', {
                              maximumFractionDigits: 1,
                            })}{' '}
                            m on hand
                          </p>
                        </div>
                        <p className="text-sm font-bold tabular-nums text-slate-900">
                          {formatCurrency(item.value)}
                        </p>
                      </div>
                      <div
                        role="img"
                        aria-label={`${item.category}: ${formatCurrency(item.value)} inventory value`}
                        className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"
                      >
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-400"
                          style={{
                            width: `${Math.max((item.value / maxCategoryValue) * 100, item.value > 0 ? 1 : 0)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-6 text-white shadow-sm">
              <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-cyan-400/10 blur-2xl" />
              <div className="relative">
                <p className="text-xs font-semibold uppercase tracking-wide text-cyan-300">
                  Portfolio Pulse
                </p>
                <h2 className="mt-1 text-lg font-bold">Stock Health</h2>
                <p className="mt-1 text-sm text-slate-300">
                  Active products compared with their minimum stock level
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-6 sm:justify-start">
                  <svg
                    viewBox="0 0 120 120"
                    role="img"
                    aria-label={`${Math.round(healthyRatio * 100)} percent of active products meet minimum stock`}
                    className="h-36 w-36 shrink-0"
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#f59e0b"
                      strokeOpacity="0.9"
                      strokeWidth="12"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#22d3ee"
                      strokeDasharray={`${healthCircleLength * healthyRatio} ${healthCircleLength}`}
                      strokeLinecap="round"
                      strokeWidth="12"
                      transform="rotate(-90 60 60)"
                    />
                    <text
                      x="60"
                      y="57"
                      textAnchor="middle"
                      className="fill-white text-2xl font-bold"
                    >
                      {Math.round(healthyRatio * 100)}%
                    </text>
                    <text
                      x="60"
                      y="75"
                      textAnchor="middle"
                      className="fill-slate-300 text-[9px] font-medium"
                    >
                      HEALTHY
                    </text>
                  </svg>

                  <div className="min-w-[170px] space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="h-2.5 w-2.5 rounded-full bg-cyan-300" />
                      <div>
                        <p className="text-sm font-semibold">
                          {healthyProducts} products healthy
                        </p>
                        <p className="text-xs text-slate-300">At or above minimum stock</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <div>
                        <p className="text-sm font-semibold">
                          {stats.lowStockCount} below minimum
                        </p>
                        <p className="text-xs text-slate-300">Review the low-stock alerts</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Low Stock Alerts */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-6">
            <div className="flex items-center gap-2 text-amber-900">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <h2 className="text-lg font-bold">
                Low-Stock Alerts ({stats.lowStockCount} Products Below Minimum Threshold)
              </h2>
            </div>
            <div className="mt-4 overflow-x-auto rounded-xl border border-amber-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-2.5">SKU</th>
                    <th className="px-4 py-2.5">Product</th>
                    <th className="px-4 py-2.5">Available</th>
                    <th className="px-4 py-2.5">Min Required</th>
                    <th className="px-4 py-2.5">Deficit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.lowStockProducts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                        No low-stock products to report.
                      </td>
                    </tr>
                  )}
                  {stats.lowStockProducts.slice(0, 15).map((item) => (
                    <tr key={item._id}>
                      <td className="px-4 py-2.5 font-mono text-xs font-bold text-blue-600">
                        {item.sku}
                      </td>
                      <td className="px-4 py-2.5 font-medium">{item.name}</td>
                      <td className="px-4 py-2.5 text-rose-700 font-semibold">
                        {item.totalLengthM}m ({item.availableRolls} rolls)
                      </td>
                      <td className="px-4 py-2.5">{item.minStockLengthM}m</td>
                      <td className="px-4 py-2.5 font-semibold text-amber-800">
                        -{item.deficitM}m
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Stock Movements */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">Recent Stock Movements</h2>
            </div>
            <div className="mt-4 space-y-2 text-sm">
              {stats.recentTransactions.length === 0 && (
                <p className="rounded-xl bg-slate-50 px-4 py-3 text-slate-500">
                  No stock movements have been recorded yet.
                </p>
              )}
              {stats.recentTransactions.map((tx) => (
                <div
                  key={tx._id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5"
                >
                  <div>
                    <span className="font-mono text-xs font-bold text-blue-600">
                      {tx.roll?.rollCode}
                    </span>{' '}
                    — <span className="font-medium">{tx.product?.name}</span>
                  </div>
                  <div className="text-xs text-slate-600">
                    <strong>{tx.type}</strong> ({tx.lengthDeltaM > 0 ? `+${tx.lengthDeltaM}` : tx.lengthDeltaM}m) ·{' '}
                    {new Date(tx.createdAt).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'PRODUCTS' && (
        <div className="mt-6 space-y-8">
          {editingProduct && (
           <form
             onSubmit={handleUpdateProduct}
             className="grid gap-4 rounded-2xl border border-blue-300 bg-white p-6 sm:grid-cols-3"
           >
             <h2 className="sm:col-span-3 text-lg font-bold">Edit Product</h2>
             <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
               <span>SKU (unique product code)</span>
               <input
                 required
                 value={editingProduct.sku || ''}
                 onChange={(e) =>
                   setEditingProduct({ ...editingProduct, sku: e.target.value })
                 }
                 className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
               />
             </label>
             <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
               <span>Product Name</span>
               <input
                 required
                 value={editingProduct.name || ''}
                 onChange={(e) =>
                   setEditingProduct({ ...editingProduct, name: e.target.value })
                 }
                 className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
               />
             </label>
             <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
               <span>Tape Category / Type</span>
               <select
                 required
                 value={editingProduct.category || ''}
                 onChange={(e) =>
                   setEditingProduct({ ...editingProduct, category: e.target.value })
                 }
                 className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
               >
                 <option>Exterior Automotive Branding</option>
                 <option>Interior Trim &amp; Badge Mounting</option>
                 <option>High-Temp Masking &amp; Paint</option>
                 <option>Reflective &amp; Safety Striping</option>
                 <option>NVH &amp; Foam Gasketing</option>
                 <option>Protective Surface Film</option>
               </select>
             </label>
             <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
               <span>Width (mm)</span>
               <input
                 type="number"
                 min="1"
                 step="any"
                 required
                 value={editingProduct.widthMm ?? ''}
                 onChange={(e) =>
                   setEditingProduct({ ...editingProduct, widthMm: Number(e.target.value) })
                 }
                 className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
               />
             </label>
             <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
               <span>Thickness (microns)</span>
               <input
                 type="number"
                 min="1"
                 step="any"
                 required
                 value={editingProduct.thicknessMicrons ?? ''}
                 onChange={(e) =>
                   setEditingProduct({
                     ...editingProduct,
                     thicknessMicrons: Number(e.target.value),
                   })
                 }
                 className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
               />
             </label>
             <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
               <span>Brand / Manufacturer</span>
               <input
                 required
                 value={editingProduct.manufacturer || ''}
                 onChange={(e) =>
                   setEditingProduct({ ...editingProduct, manufacturer: e.target.value })
                 }
                 className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
               />
             </label>
             <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
               <span>Standard Roll Length (m)</span>
               <input
                 type="number"
                 min="1"
                 step="any"
                 required
                 value={editingProduct.standardRollLengthM ?? ''}
                 onChange={(e) =>
                   setEditingProduct({
                     ...editingProduct,
                     standardRollLengthM: Number(e.target.value),
                   })
                 }
                 className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
               />
             </label>
             <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
               <span>Purchase Price (₹ / m)</span>
               <input
                 type="number"
                 min="0"
                 step="any"
                 required
                 value={editingProduct.purchasePricePerM ?? ''}
                 onChange={(e) =>
                   setEditingProduct({
                     ...editingProduct,
                     purchasePricePerM: Number(e.target.value),
                   })
                 }
                 className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
               />
             </label>
             <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
               <span>Selling Price (₹ / m)</span>
               <input
                 type="number"
                 min="0"
                 step="any"
                 required
                 value={editingProduct.sellingPricePerM ?? ''}
                 onChange={(e) =>
                   setEditingProduct({
                     ...editingProduct,
                     sellingPricePerM: Number(e.target.value),
                   })
                 }
                 className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
               />
             </label>
             <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
               <span>Minimum Stock Level (m)</span>
               <input
                 type="number"
                 min="0"
                 step="any"
                 required
                 value={editingProduct.minStockLengthM ?? ''}
                 onChange={(e) =>
                   setEditingProduct({
                     ...editingProduct,
                     minStockLengthM: Number(e.target.value),
                   })
                 }
                 className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
               />
             </label>
             <div className="sm:col-span-3 flex gap-2">
               <button type="submit" className="rounded-xl bg-blue-600 px-4 py-2 text-white">
                 Save Changes
               </button>
               <button
                 type="button"
                 onClick={() => setEditingProduct(null)}
                 className="rounded-xl border border-slate-300 px-4 py-2"
               >
                 Cancel
               </button>
             </div>
           </form>
         )}
          <form
            onSubmit={handleCreateProduct}
            className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3"
          >
            <h2 className="sm:col-span-3 text-lg font-bold text-slate-900 flex items-center gap-2">
              <Plus className="h-5 w-5 text-blue-600" /> Add New Tape SKU
            </h2>
           <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
             <span>SKU (unique product code)</span>
             <input
               required
               placeholder="e.g. MB-TP-201"
               value={newProduct.sku}
               onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })}
               className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
             />
           </label>
           <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
             <span>Product Name</span>
             <input
               required
               value={newProduct.name}
               onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
               className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
             />
           </label>
           <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
             <span>Tape Category / Type</span>
             <select
               value={newProduct.category}
               onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
               className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
             >
               <option>Exterior Automotive Branding</option>
               <option>Interior Trim &amp; Badge Mounting</option>
               <option>High-Temp Masking &amp; Paint</option>
               <option>Reflective &amp; Safety Striping</option>
               <option>NVH &amp; Foam Gasketing</option>
               <option>Protective Surface Film</option>
             </select>
           </label>
           <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
             <span>Width (mm)</span>
             <input
               type="number"
               min="1"
               step="any"
               required
               value={newProduct.widthMm}
               onChange={(e) => setNewProduct({ ...newProduct, widthMm: Number(e.target.value) })}
               className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
             />
           </label>
           <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
             <span>Thickness (microns)</span>
             <input
               type="number"
               min="1"
               step="any"
               required
               value={newProduct.thicknessMicrons}
               onChange={(e) =>
                 setNewProduct({ ...newProduct, thicknessMicrons: Number(e.target.value) })
               }
               className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
             />
           </label>
           <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
             <span>Brand / Manufacturer</span>
             <input
               required
               value={newProduct.manufacturer}
               onChange={(e) => setNewProduct({ ...newProduct, manufacturer: e.target.value })}
               className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
             />
           </label>
           <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
             <span>Standard Roll Length (m)</span>
             <input
               type="number"
               min="1"
               step="any"
               required
               value={newProduct.standardRollLengthM}
               onChange={(e) =>
                 setNewProduct({ ...newProduct, standardRollLengthM: Number(e.target.value) })
               }
               className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
             />
           </label>
           <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
             <span>Purchase Price (₹ / m)</span>
             <input
               type="number"
               min="0"
               step="any"
               required
               value={newProduct.purchasePricePerM}
               onChange={(e) =>
                 setNewProduct({ ...newProduct, purchasePricePerM: Number(e.target.value) })
               }
               className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
             />
           </label>
           <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
             <span>Selling Price (₹ / m)</span>
             <input
               type="number"
               min="0"
               step="any"
               required
               value={newProduct.sellingPricePerM}
               onChange={(e) =>
                 setNewProduct({ ...newProduct, sellingPricePerM: Number(e.target.value) })
               }
               className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
             />
           </label>
           <label className="flex flex-col gap-1 text-xs font-semibold text-slate-600">
             <span>Minimum Stock Level (m)</span>
             <input
               type="number"
               min="0"
               step="any"
               required
               value={newProduct.minStockLengthM}
               onChange={(e) =>
                 setNewProduct({ ...newProduct, minStockLengthM: Number(e.target.value) })
               }
               className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900"
             />
           </label>
            <button
              type="submit"
              className="sm:col-span-3 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Create Product SKU
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Stock (m)</th>
                    <th className="px-4 py-3">Min Threshold</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                        No products yet. Use the form above to create your first SKU.
                      </td>
                    </tr>
                  )}
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-blue-600">
                        {p.sku}
                      </td>
                      <td className="px-4 py-3 font-medium">{p.name}</td>
                      <td className="px-4 py-3">{p.totalLengthM}m</td>
                      <td className="px-4 py-3">{p.minStockLengthM}m</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            p.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {p.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setEditingProduct({...p})}
                          className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-blue-50"
                        >
                           Edit
</button>

<button
  onClick={() => handleToggleProduct(p._id)}
  className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium hover:bg-slate-50"
>
                          {p.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'VENDORS' && (
        <div className="mt-6 space-y-8">
          <form
            onSubmit={handleCreateVendor}
            className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3"
          >
            <h2 className="sm:col-span-3 text-lg font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-blue-600" /> Register New Tape Vendor
            </h2>
            <input
              required
              placeholder="Vendor Company Name"
              value={newVendor.name}
              onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Contact Person"
              value={newVendor.contactPerson}
              onChange={(e) => setNewVendor({ ...newVendor, contactPerson: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email"
              value={newVendor.email}
              onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Phone"
              value={newVendor.phone}
              onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="GST / Tax ID"
              value={newVendor.gstOrTaxId}
              onChange={(e) => setNewVendor({ ...newVendor, gstOrTaxId: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Facility Address"
              value={newVendor.address}
              onChange={(e) => setNewVendor({ ...newVendor, address: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="sm:col-span-3 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Save Vendor
            </button>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {vendors.length === 0 && (
              <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500 md:col-span-2">
                No vendors registered yet. Use the form above to add your first vendor.
              </p>
            )}
            {vendors.map((v) => (
              <div
                key={v._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">{v.name}</h3>
                    <p className="text-xs text-slate-500">
                      {v.contactPerson} · {v.phone} · {v.email}
                    </p>
                  </div>
                  <button
                    onClick={() => viewVendorHistory(v)}
                    className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold hover:bg-slate-50"
                  >
                    Purchase History
                  </button>
                </div>
                <div className="mt-4 flex gap-6 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <span>
                    Rolls Supplied: <strong>{v.totalRollsSupplied}</strong>
                  </span>
                  <span>
                    Total Metres: <strong>{v.totalMetresSupplied}m</strong>
                  </span>
                  <span>
                    SKUs Supplied: <strong>{v.productsSuppliedCount}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>

          {selectedVendorName && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-bold text-slate-900">
                Purchase Receipts from {selectedVendorName}
              </h3>
              <div className="mt-3 space-y-2 text-xs">
                {selectedVendorHistory.length === 0 ? (
                  <p className="text-slate-500">No purchase receipts logged yet.</p>
                ) : (
                  selectedVendorHistory.map((h) => (
                    <div
                      key={h._id}
                      className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"
                    >
                      <span>
                        <strong>{h.product?.sku}</strong> — {h.product?.name} (Roll:{' '}
                        {h.roll?.rollCode})
                      </span>
                      <span>
                        +{h.lengthDeltaM}m · {new Date(h.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
