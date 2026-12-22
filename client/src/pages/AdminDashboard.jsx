import { useState, useEffect, useCallback } from 'react';
import {
  getProducts, deleteProduct, getBills, exportSalesExcel,
  resetSales, resetProducts, resetQuantities
} from '../services/api';
import AdminProductModal from '../components/AdminProductModal';
import AdminQRModal from '../components/AdminQRModal';
import { useAuth } from '../context/AuthContext';
import {
  Plus, Trash2, Edit3, Package, IndianRupee, Hash, Search,
  BarChart3, TrendingUp, ShoppingBag, RefreshCw, LayoutGrid, List, QrCode,
  FileSpreadsheet, Receipt, RotateCcw, AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';

function StatCard({ icon: Icon, label, value, color, bgColor }) {
  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 16,
        padding: '20px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        transition: 'all 0.3s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255,196,0,0.35)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          background: bgColor,
          borderRadius: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={22} color={color} />
      </div>
      <div>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 4, fontWeight: 500 }}>{label}</p>
        <p style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0' }}>{value}</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { admin } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [totalSalesRevenue, setTotalSalesRevenue] = useState(0);
  const [totalBillsCount, setTotalBillsCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetType, setResetType] = useState('sales'); // 'sales' | 'quantities' | 'all'
  const [isResetting, setIsResetting] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, billsRes] = await Promise.all([
        getProducts(),
        getBills({ all: 'true' }).catch(() => ({ data: [] })),
      ]);
      setProducts(prodRes.data || []);
      if (Array.isArray(billsRes.data)) {
        const rev = billsRes.data.reduce((sum, b) => sum + (Number(b.grandTotal) || 0), 0);
        setTotalSalesRevenue(rev);
        setTotalBillsCount(billsRes.data.length);
      }
    } catch {
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const confirmDeleteProduct = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    const { _id, name } = productToDelete;
    try {
      await deleteProduct(_id);
      setProducts((prev) => prev.filter((p) => p._id !== _id));
      toast.success(`"${name}" deleted successfully! 🗑️`);
      setProductToDelete(null);
      fetchDashboardData();
    } catch (err) {
      console.error('Delete product error:', err);
      toast.error(err.response?.data?.message || 'Failed to delete product.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetDashboard = async () => {
    setIsResetting(true);
    const toastId = toast.loading('Resetting dashboard data...');
    try {
      if (resetType === 'sales') {
        const res = await resetSales();
        toast.dismiss(toastId);
        toast.success(`Sales history reset! ${res.data?.deletedCount || 0} bills cleared. 🔄`);
      } else if (resetType === 'quantities') {
        const res = await resetQuantities();
        toast.dismiss(toastId);
        toast.success('All product quantities reset to 0! 🔄');
      } else if (resetType === 'all') {
        await Promise.all([resetSales(), resetProducts()]);
        toast.dismiss(toastId);
        toast.success('Complete reset done! All sales and products cleared. 🔄');
      }
      setResetModalOpen(false);
      await fetchDashboardData();
    } catch (err) {
      toast.dismiss(toastId);
      console.error('Reset error:', err);
      toast.error(err.response?.data?.message || 'Failed to reset dashboard data.');
    } finally {
      setIsResetting(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditingProduct(null);
  };

  // Export Sales History as Excel Sheet
  const exportSalesReport = () => {
    setExporting(true);
    const toastId = toast.loading('Exporting sales history to Excel...');
    try {
      const token = localStorage.getItem('adminToken') || '';
      const downloadUrl = `/api/bills/export/excel?token=${encodeURIComponent(token)}`;

      const iframe = document.createElement('iframe');
      iframe.style.display = 'none';
      iframe.src = downloadUrl;
      document.body.appendChild(iframe);

      setTimeout(() => {
        document.body.removeChild(iframe);
        setExporting(false);
        toast.dismiss(toastId);
        toast.success('Excel report downloaded to your Downloads folder! 📊');
      }, 2000);
    } catch (err) {
      setExporting(false);
      toast.dismiss(toastId);
      console.error('Export error:', err);
      toast.error('Failed to export sales report.');
    }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalInventoryValue = products.reduce((s, p) => s + p.price * p.quantity, 0);
  const totalItems = products.reduce((s, p) => s + p.quantity, 0);
  const lowStockCount = products.filter((p) => p.quantity <= 5).length;

  const getStockBadge = (qty) => {
    if (qty === 0) return { label: 'Out of Stock', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' };
    if (qty <= 5) return { label: 'Low Stock', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' };
    return { label: 'In Stock', color: '#10b981', bg: 'rgba(16,185,129,0.12)' };
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', padding: '28px 20px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div
        className="animate-fade-in-up"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}
      >
        <div>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 900,
              background: 'linear-gradient(135deg, #ffffff, #ffc400)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: 4,
            }}
          >
            Inventory & Sales Dashboard
          </h1>
          <p style={{ color: '#e5e7eb', fontSize: 14 }}>
            Logged in as <strong style={{ color: '#ffc400' }}>{admin?.username}</strong> · Manage inventory & export reports
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            onClick={fetchDashboardData}
            id="refresh-products-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 14px',
              borderRadius: 10,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 600,
              transition: 'all 0.2s',
            }}
          >
            <RefreshCw size={14} color="#ffc400" />
            Refresh
          </button>
          <button
            onClick={exportSalesReport}
            disabled={exporting}
            id="export-sales-excel-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 14px',
              borderRadius: 10,
              background: 'linear-gradient(135deg, rgba(220, 38, 38, 0.2), rgba(255, 196, 0, 0.25))',
              border: '1px solid rgba(255, 196, 0, 0.45)',
              color: '#ffc400',
              cursor: exporting ? 'not-allowed' : 'pointer',
              fontSize: 13,
              fontWeight: 700,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              if (!exporting) e.currentTarget.style.background = 'linear-gradient(135deg, rgba(220, 38, 38, 0.35), rgba(255, 196, 0, 0.35))';
            }}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'linear-gradient(135deg, rgba(220, 38, 38, 0.2), rgba(255, 196, 0, 0.25))')}
          >
            <FileSpreadsheet size={15} color="#ffc400" />
            {exporting ? 'Exporting...' : 'Export Sales Excel'}
          </button>
          <button
            onClick={() => setQrModalOpen(true)}
            id="manage-qr-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 14px',
              borderRadius: 10,
              background: 'rgba(255, 196, 0, 0.15)',
              border: '1px solid rgba(255, 196, 0, 0.4)',
              color: '#ffc400',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 700,
              transition: 'all 0.2s',
            }}
          >
            <QrCode size={15} color="#ffc400" />
            Payment QR Code
          </button>
          <button
            onClick={() => setResetModalOpen(true)}
            id="reset-dashboard-btn"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '9px 14px',
              borderRadius: 10,
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#f87171',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 700,
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.25)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)')}
          >
            <RotateCcw size={14} color="#f87171" />
            Reset Dashboard
          </button>
          <button
            onClick={() => { setEditingProduct(null); setModalOpen(true); }}
            id="add-product-btn"
            className="btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}
          >
            <Plus size={16} />
            Add Product
          </button>
        </div>
      </div>

      {/* Stats */}
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}
      >
        <StatCard icon={ShoppingBag} label="Total Products" value={products.length} color="#ef4444" bgColor="rgba(220, 38, 38, 0.18)" />
        <StatCard icon={Receipt} label="Total Sales Revenue" value={`₹${totalSalesRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`} color="#ffc400" bgColor="rgba(255, 196, 0, 0.2)" />
        <StatCard icon={Hash} label="Total Units" value={totalItems.toLocaleString()} color="#ffffff" bgColor="rgba(220, 38, 38, 0.25)" />
        <StatCard icon={IndianRupee} label="Inventory Value" value={`₹${totalInventoryValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`} color="#ffc400" bgColor="rgba(255, 196, 0, 0.18)" />
        <StatCard icon={TrendingUp} label="Low Stock Items" value={lowStockCount} color="#ef4444" bgColor="rgba(220, 38, 38, 0.18)" />
      </div>

      {/* Search & View Toggle */}
      <div
        style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
          />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field"
            style={{ paddingLeft: 42 }}
            id="search-products-input"
          />
        </div>
        <div
          style={{
            display: 'flex',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 10,
            overflow: 'hidden',
          }}
        >
          {[{ mode: 'grid', Icon: LayoutGrid }, { mode: 'list', Icon: List }].map(({ mode, Icon }) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              style={{
                padding: '8px 12px',
                background: viewMode === mode ? 'rgba(220,38,38,0.25)' : 'transparent',
                border: 'none',
                color: viewMode === mode ? '#ffc400' : 'var(--color-text-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                transition: 'all 0.2s',
              }}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
        <span style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
          {filtered.length} product{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Products Grid / List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
          <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
        </div>
      ) : filtered.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '60px 20px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px dashed rgba(255,255,255,0.1)',
            borderRadius: 16,
          }}
        >
          <Package size={48} style={{ color: 'rgba(255,255,255,0.15)', marginBottom: 16, display: 'block', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--color-text-muted)', fontSize: 15 }}>
            {searchQuery ? `No products match "${searchQuery}"` : 'No products yet. Add your first product!'}
          </p>
          {!searchQuery && (
            <button
              onClick={() => { setEditingProduct(null); setModalOpen(true); }}
              className="btn-primary"
              style={{ marginTop: 16, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Plus size={16} />
              Add First Product
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 16,
          }}
        >
          {filtered.map((product) => {
            const badge = getStockBadge(product.quantity);
            return (
              <div
                key={product._id}
                className="animate-fade-in-up product-card"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 14,
                  padding: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                {/* Product icon */}
                <div
                  style={{
                    width: 48,
                    height: 48,
                    background: 'linear-gradient(135deg, rgba(220,38,38,0.2), rgba(255,196,0,0.15))',
                    border: '1px solid rgba(220,38,38,0.3)',
                    borderRadius: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Package size={22} color="#ffc400" />
                </div>

                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: '#ffffff', marginBottom: 6, lineHeight: 1.3 }}>
                    {product.name}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 18, fontWeight: 800, color: '#ffc400' }}>
                      ₹{product.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: 20,
                        background: badge.bg,
                        color: badge.color,
                      }}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
                    {product.quantity} units available
                  </p>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 12 }}>
                  <button
                    onClick={() => handleEdit(product)}
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      padding: '8px',
                      borderRadius: 8,
                      background: 'rgba(255,196,0,0.1)',
                      border: '1px solid rgba(255,196,0,0.25)',
                      color: '#ffc400',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,196,0,0.2)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,196,0,0.1)')}
                  >
                    <Edit3 size={13} />
                    Edit
                  </button>
                  <button
                    onClick={() => setProductToDelete(product)}
                    id={`delete-product-btn-${product._id}`}
                    data-testid="delete-product-btn"
                    className="delete-product-btn"
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      padding: '8px',
                      borderRadius: 8,
                      background: 'rgba(239,68,68,0.1)',
                      border: '1px solid rgba(239,68,68,0.25)',
                      color: '#f87171',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 600,
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(239,68,68,0.2)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(239,68,68,0.1)')}
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((product) => {
            const badge = getStockBadge(product.quantity);
            return (
              <div
                key={product._id}
                className="animate-fade-in-up"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: 12,
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(255,196,0,0.35)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
              >
                <Package size={18} color="#ffc400" style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, fontWeight: 600, color: '#ffffff', fontSize: 14 }}>{product.name}</span>
                <span style={{ color: '#ffc400', fontWeight: 700, fontSize: 15 }}>
                  ₹{product.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <span style={{ fontSize: 12, color: 'var(--color-text-muted)', minWidth: 80, textAlign: 'center' }}>
                  {product.quantity} units
                </span>
                <span
                  style={{
                    fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20,
                    background: badge.bg, color: badge.color, minWidth: 80, textAlign: 'center',
                  }}
                >
                  {badge.label}
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => handleEdit(product)}
                    style={{
                      padding: '7px 12px', borderRadius: 8, background: 'rgba(255,196,0,0.1)', border: '1px solid rgba(255,196,0,0.25)',
                      color: '#ffc400', cursor: 'pointer', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.2s',
                    }}
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                  <button
                    onClick={() => setProductToDelete(product)}
                    id={`delete-product-list-btn-${product._id}`}
                    data-testid="delete-product-btn"
                    className="delete-product-btn"
                    style={{
                      padding: '7px 12px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                      color: '#f87171', cursor: 'pointer', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.2s',
                    }}
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Modal */}
      <AdminProductModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        onSuccess={fetchDashboardData}
        editingProduct={editingProduct}
      />

      {/* Payment QR Code Modal */}
      <AdminQRModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
      />

      {/* In-App Delete Confirmation Modal */}
      {productToDelete && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(8px)',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !isDeleting) setProductToDelete(null);
          }}
        >
          <div
            className="animate-fade-in-up"
            style={{
              background: 'linear-gradient(135deg, #180a0a, #260d0d)',
              border: '1px solid rgba(220,38,38,0.4)',
              borderRadius: 20,
              padding: 28,
              width: '100%',
              maxWidth: 440,
              boxShadow: '0 25px 50px rgba(0,0,0,0.7)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'rgba(239,68,68,0.15)',
                border: '1px solid rgba(239,68,68,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px',
              }}
            >
              <Trash2 size={26} color="#ef4444" />
            </div>

            <h3 style={{ fontSize: 20, fontWeight: 800, color: '#ffffff', marginBottom: 8 }}>
              Delete Product?
            </h3>
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 20, lineHeight: 1.5 }}>
              Are you sure you want to delete <strong style={{ color: '#ffc400' }}>"{productToDelete.name}"</strong>?
              This will permanently remove it from your inventory.
            </p>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setProductToDelete(null)}
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#ffffff',
                  cursor: isDeleting ? 'not-allowed' : 'pointer',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteProduct}
                id="confirm-delete-btn"
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: 10,
                  background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
                  border: '1px solid rgba(220,38,38,0.4)',
                  color: '#ffffff',
                  cursor: isDeleting ? 'not-allowed' : 'pointer',
                  fontSize: 14,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  boxShadow: '0 4px 14px rgba(220,38,38,0.4)',
                }}
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Dashboard Modal */}
      {resetModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(8px)',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !isResetting) setResetModalOpen(false);
          }}
        >
          <div
            className="animate-fade-in-up"
            style={{
              background: 'linear-gradient(135deg, #180909, #290d0d)',
              border: '1px solid rgba(239,68,68,0.4)',
              borderRadius: 20,
              padding: 28,
              width: '100%',
              maxWidth: 480,
              boxShadow: '0 25px 60px rgba(0,0,0,0.85)',
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: 'rgba(239,68,68,0.15)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <AlertTriangle size={28} color="#ef4444" />
              </div>
              <h3 style={{ fontSize: 21, fontWeight: 900, color: '#ffffff', marginBottom: 6 }}>
                Reset Dashboard Data
              </h3>
              <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 }}>
                Select which data you want to reset. This action will update your dashboard metrics immediately.
              </p>
            </div>

            {/* Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
              {/* Option 1: Sales Only */}
              <div
                onClick={() => setResetType('sales')}
                id="reset-opt-sales"
                style={{
                  padding: 14,
                  borderRadius: 12,
                  border: resetType === 'sales' ? '2px solid #ffc400' : '1px solid rgba(255,255,255,0.1)',
                  background: resetType === 'sales' ? 'rgba(255,196,0,0.08)' : 'rgba(255,255,255,0.03)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  transition: 'all 0.2s',
                }}
              >
                <input
                  type="radio"
                  name="resetType"
                  checked={resetType === 'sales'}
                  onChange={() => setResetType('sales')}
                  style={{ accentColor: '#ffc400', marginTop: 3, cursor: 'pointer' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, color: '#ffffff', fontSize: 14 }}>
                      Reset Sales & Revenue
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 12, background: 'rgba(255,196,0,0.2)', color: '#ffc400' }}>
                      Recommended
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: 0 }}>
                    Clears all bill transactions & resets Total Sales Revenue to ₹0. All products and inventory stay safe.
                  </p>
                </div>
              </div>

              {/* Option 2: Stock Quantities */}
              <div
                onClick={() => setResetType('quantities')}
                id="reset-opt-quantities"
                style={{
                  padding: 14,
                  borderRadius: 12,
                  border: resetType === 'quantities' ? '2px solid #ffc400' : '1px solid rgba(255,255,255,0.1)',
                  background: resetType === 'quantities' ? 'rgba(255,196,0,0.08)' : 'rgba(255,255,255,0.03)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  transition: 'all 0.2s',
                }}
              >
                <input
                  type="radio"
                  name="resetType"
                  checked={resetType === 'quantities'}
                  onChange={() => setResetType('quantities')}
                  style={{ accentColor: '#ffc400', marginTop: 3, cursor: 'pointer' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, color: '#ffffff', fontSize: 14 }}>
                      Reset Inventory Stock to Zero
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 12, background: 'rgba(245,158,11,0.2)', color: '#f59e0b' }}>
                      Stock Reset
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: 0 }}>
                    Sets available stock quantities to 0 for all products without deleting products.
                  </p>
                </div>
              </div>

              {/* Option 3: Complete Reset */}
              <div
                onClick={() => setResetType('all')}
                id="reset-opt-all"
                style={{
                  padding: 14,
                  borderRadius: 12,
                  border: resetType === 'all' ? '2px solid #ef4444' : '1px solid rgba(255,255,255,0.1)',
                  background: resetType === 'all' ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.03)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  transition: 'all 0.2s',
                }}
              >
                <input
                  type="radio"
                  name="resetType"
                  checked={resetType === 'all'}
                  onChange={() => setResetType('all')}
                  style={{ accentColor: '#ef4444', marginTop: 3, cursor: 'pointer' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, color: '#f87171', fontSize: 14 }}>
                      Complete Store Reset
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 12, background: 'rgba(239,68,68,0.2)', color: '#ef4444' }}>
                      Full Clear
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: 0 }}>
                    Permanently deletes all sales history, bills, and all products in inventory.
                  </p>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                disabled={isResetting}
                onClick={() => setResetModalOpen(false)}
                id="cancel-reset-btn"
                style={{
                  flex: 1,
                  padding: '11px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: '#ffffff',
                  cursor: isResetting ? 'not-allowed' : 'pointer',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isResetting}
                onClick={handleResetDashboard}
                id="confirm-reset-btn"
                style={{
                  flex: 1.3,
                  padding: '11px',
                  borderRadius: 10,
                  background: 'linear-gradient(135deg, #dc2626, #b91c1c)',
                  border: '1px solid rgba(220,38,38,0.4)',
                  color: '#ffffff',
                  cursor: isResetting ? 'not-allowed' : 'pointer',
                  fontSize: 14,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  boxShadow: '0 4px 14px rgba(220,38,38,0.4)',
                }}
              >
                <RotateCcw size={15} />
                {isResetting ? 'Resetting...' : 'Confirm Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
