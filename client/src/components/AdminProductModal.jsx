import { useState, useEffect, useRef } from 'react';
import { X, Plus, Minus, Package, Hash, IndianRupee, Loader2 } from 'lucide-react';
import { createProduct, updateProduct } from '../services/api';
import toast from 'react-hot-toast';

export default function AdminProductModal({ isOpen, onClose, onSuccess, editingProduct }) {
  const [form, setForm] = useState({ name: '', price: '', quantity: '' });
  const [loading, setLoading] = useState(false);
  const nameRef = useRef(null);

  const isEditing = !!editingProduct;

  useEffect(() => {
    if (isOpen) {
      if (editingProduct) {
        setForm({
          name: editingProduct.name,
          price: editingProduct.price,
          quantity: editingProduct.quantity,
        });
      } else {
        setForm({ name: '', price: '', quantity: '' });
      }
      setTimeout(() => nameRef.current?.focus(), 100);
    }
  }, [isOpen, editingProduct]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    if (!trimmedName) return toast.error('Product name is required.');
    if (isNaN(form.price) || form.price === '' || Number(form.price) < 0)
      return toast.error('Enter a valid price (≥ 0).');
    if (isNaN(form.quantity) || form.quantity === '' || Number(form.quantity) < 0)
      return toast.error('Enter a valid quantity (≥ 0).');

    setLoading(true);
    try {
      const payload = {
        name: trimmedName,
        price: parseFloat(Number(form.price).toFixed(2)),
        quantity: parseInt(form.quantity, 10),
      };

      if (isEditing) {
        await updateProduct(editingProduct._id, payload);
        toast.success('Product updated successfully!');
      } else {
        await createProduct(payload);
        toast.success('Product added to inventory!');
      }

      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(8px)',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="animate-fade-in-up"
        style={{
          background: 'linear-gradient(135deg, #180a0a, #260d0d)',
          border: '1px solid rgba(220,38,38,0.3)',
          borderRadius: 20,
          padding: 28,
          width: '100%',
          maxWidth: 480,
          boxShadow: '0 25px 50px rgba(0,0,0,0.6)',
          position: 'relative',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, color: '#ffffff', marginBottom: 2 }}>
              {isEditing ? '✏️ Edit Product' : '➕ Add New Product'}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
              {isEditing ? 'Update the product details below.' : 'Fill in the details to add to inventory.'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--color-text-muted)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(239,68,68,0.2)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Product Name */}
          <div>
            <label
              style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}
            >
              <Package size={13} /> Product Name
            </label>
            <input
              ref={nameRef}
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Wireless Headphones"
              className="input-field"
              required
              id="product-name"
            />
          </div>

          {/* Price & Quantity Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div>
              <label
                style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}
              >
                <IndianRupee size={13} /> Price (₹)
              </label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="₹ 0.00"
                min="0"
                step="0.01"
                className="input-field"
                required
                id="product-price"
              />
            </div>
            <div>
              <label
                style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}
              >
                <Hash size={13} /> Qty Available
              </label>
              <input
                type="number"
                name="quantity"
                value={form.quantity}
                onChange={handleChange}
                placeholder="0"
                min="0"
                step="1"
                className="input-field"
                required
                id="product-quantity"
              />
            </div>
          </div>

          {/* Preview */}
          {form.name && form.price && (
            <div
              style={{
                background: 'rgba(255,196,0,0.08)',
                border: '1px solid rgba(255,196,0,0.25)',
                borderRadius: 12,
                padding: '12px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 13, color: '#ffc400', fontWeight: 600 }}>Preview</span>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#ffffff' }}>{form.name || '—'}</p>
                <p style={{ fontSize: 13, color: '#ffc400', fontWeight: 700 }}>
                  ₹{form.price ? Number(form.price).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : '0.00'}
                  {' · '}
                  <span style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>Qty: {form.quantity || 0}</span>
                </p>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            id="submit-product-btn"
            className="btn-primary"
            style={{
              marginTop: 4,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              fontSize: 15,
              padding: '13px',
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            {loading ? (
              <>
                <Loader2 size={18} style={{ animation: 'spin 0.7s linear infinite' }} />
                Saving...
              </>
            ) : (
              <>{isEditing ? '💾 Update Product' : '✅ Add Product'}</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
