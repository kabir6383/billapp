import { useState, useEffect, useCallback, useMemo } from 'react';
import { getProducts, createBill } from '../services/api';
import PaymentQRModal from '../components/PaymentQRModal';
import {
  Search, ShoppingCart, Plus, Minus, Trash2, Package,
  IndianRupee, User, Phone, MessageCircle, CheckCircle2,
  RefreshCw, X, ChevronRight, AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const fmt = (n) =>
  Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function buildWhatsAppMessage(invoiceNumber, customerName, items, grandTotal) {
  const date = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const itemLines = items
    .map((i) => `  • ${i.name} × ${i.quantity}  →  ₹${fmt(i.price * i.quantity)}`)
    .join('\n');

  return (
    `🧾 *INVOICE - ${invoiceNumber}*\n` +
    `📅 Date: ${date}\n` +
    `👤 Customer: ${customerName}\n\n` +
    `*Items:*\n${itemLines}\n\n` +
    `━━━━━━━━━━━━━━━━━━━━\n` +
    `💰 *Grand Total: ₹${fmt(grandTotal)}*\n` +
    `━━━━━━━━━━━━━━━━━━━━\n\n` +
    `Thank you for shopping with us! 🙏\n` +
    `_Powered by BillWave_`
  );
}

// ─── CartItem ─────────────────────────────────────────────────────────────────
function CartItem({ item, onIncrease, onDecrease, onRemove, maxQty }) {
  return (
    <div
      className="cart-item-enter"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '12px 14px',
        borderRadius: 12,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.07)',
        transition: 'all 0.2s ease',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontWeight: 700, fontSize: 13, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {item.name}
        </p>
        <p style={{ fontSize: 12, color: '#facc15', marginTop: 2, fontWeight: 600 }}>
          ₹{fmt(item.price)} each
        </p>
      </div>

      {/* Qty Controls */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          background: 'rgba(255,255,255,0.06)',
          borderRadius: 8,
          padding: '2px',
        }}
      >
        <button
          onClick={() => onDecrease(item._id)}
          style={{
            width: 26, height: 26, borderRadius: 6, border: 'none',
            background: item.quantity === 1 ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.08)',
            color: item.quantity === 1 ? '#ef4444' : '#e5e7eb',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s',
          }}
        >
          {item.quantity === 1 ? <Trash2 size={12} /> : <Minus size={12} />}
        </button>
        <span style={{ fontSize: 13, fontWeight: 800, color: '#ffffff', minWidth: 22, textAlign: 'center' }}>
          {item.quantity}
        </span>
        <button
          onClick={() => onIncrease(item._id)}
          disabled={item.quantity >= maxQty}
          style={{
            width: 26, height: 26, borderRadius: 6, border: 'none',
            background: item.quantity >= maxQty ? 'rgba(255,255,255,0.03)' : 'linear-gradient(135deg, #ef4444, #dc2626)',
            color: item.quantity >= maxQty ? 'rgba(255,255,255,0.2)' : '#ffffff',
            cursor: item.quantity >= maxQty ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s',
            boxShadow: item.quantity >= maxQty ? 'none' : '0 2px 8px rgba(220,38,38,0.4)',
          }}
        >
          <Plus size={12} />
        </button>
      </div>

      <p style={{ minWidth: 70, textAlign: 'right', fontWeight: 800, fontSize: 14, color: '#ffffff' }}>
        ₹{fmt(item.price * item.quantity)}
      </p>
    </div>
  );
}

// ─── ProductCard ──────────────────────────────────────────────────────────────
function ProductCard({ product, inCart, onAdd }) {
  const outOfStock = product.quantity === 0;
  return (
    <button
      onClick={() => !outOfStock && onAdd(product)}
      disabled={outOfStock}
      style={{
        width: '100%',
        padding: 14,
        borderRadius: 14,
        background: inCart
          ? 'rgba(220, 38, 38, 0.14)'
          : outOfStock
          ? 'rgba(255,255,255,0.02)'
          : 'rgba(255,255,255,0.04)',
        border: `1px solid ${inCart ? '#ef4444' : 'rgba(255,255,255,0.1)'}`,
        cursor: outOfStock ? 'not-allowed' : 'pointer',
        textAlign: 'left',
        opacity: outOfStock ? 0.45 : 1,
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: inCart ? '0 0 15px rgba(220, 38, 38, 0.3)' : undefined,
      }}
      className="product-card"
    >
      {/* Active indicator */}
      {inCart && (
        <div
          style={{
            position: 'absolute', top: 10, right: 10,
            width: 20, height: 20, borderRadius: '50%',
            background: 'linear-gradient(135deg, #ef4444, #facc15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 6px rgba(220, 38, 38, 0.5)',
          }}
        >
          <CheckCircle2 size={13} color="#ffffff" />
        </div>
      )}

      <div
        style={{
          width: 40, height: 40,
          background: outOfStock ? 'rgba(255,255,255,0.04)' : 'linear-gradient(135deg, rgba(220,38,38,0.2), rgba(250,204,21,0.2))',
          border: '1px solid rgba(220,38,38,0.3)',
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 10,
        }}
      >
        <Package size={18} color={outOfStock ? 'rgba(255,255,255,0.2)' : '#facc15'} />
      </div>

      <p style={{ fontWeight: 800, fontSize: 13, color: '#ffffff', marginBottom: 4, lineHeight: 1.3 }}>
        {product.name}
      </p>
      <p style={{ fontSize: 17, fontWeight: 900, color: '#facc15', marginBottom: 4 }}>
        ₹{fmt(product.price)}
      </p>
      <p style={{ fontSize: 11, fontWeight: 600, color: outOfStock ? '#ef4444' : product.quantity <= 5 ? '#facc15' : 'rgba(255,255,255,0.6)' }}>
        {outOfStock ? '⚠ Out of stock' : `${product.quantity} avail.`}
      </p>
    </button>
  );
}

// ─── Main BillingPOS ──────────────────────────────────────────────────────────
export default function BillingPOS() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [lastBill, setLastBill] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const { data } = await getProducts();
      setProducts(data);
    } catch {
      toast.error('Failed to load products. Is the server running?');
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())),
    [products, search]
  );

  const cartMap = useMemo(() => new Map(cart.map((i) => [i._id, i])), [cart]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        if (existing.quantity >= product.quantity) {
          toast.error(`Only ${product.quantity} units of "${product.name}" available.`);
          return prev;
        }
        return prev.map((i) => i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const increaseQty = (id) => {
    const product = products.find((p) => p._id === id);
    const cartItem = cart.find((i) => i._id === id);
    if (cartItem && product && cartItem.quantity >= product.quantity) {
      toast.error(`Max stock reached (${product.quantity}).`);
      return;
    }
    setCart((prev) => prev.map((i) => i._id === id ? { ...i, quantity: i.quantity + 1 } : i));
  };

  const decreaseQty = (id) => {
    setCart((prev) => {
      const item = prev.find((i) => i._id === id);
      if (item?.quantity === 1) {
        return prev.filter((i) => i._id !== id);
      }
      return prev.map((i) => i._id === id ? { ...i, quantity: i.quantity - 1 } : i);
    });
  };

  const removeItem = (id) => setCart((prev) => prev.filter((i) => i._id !== id));

  const grandTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  const [inputError, setInputError] = useState('');
  const [showQRModal, setShowQRModal] = useState(false);

  // 1. Cashier clicks Complete Sale -> opens Payment QR Modal with Grand Total & QR Code
  const handleCompleteSale = () => {
    if (cart.length === 0) {
      return toast.error('Cart is empty. Add some products.', { id: 'checkout-validation' });
    }
    setShowQRModal(true);
  };

  // 2. Cashier clicks Payment Completed inside the QR Modal -> products are sold!
  const handleConfirmPayment = async () => {
    const finalCustomerName = customerName.trim() || 'Walk-in Customer';

    setCheckingOut(true);
    try {
      const payload = {
        customerName: finalCustomerName,
        customerPhone: customerPhone.trim() || 'N/A',
        items: cart.map((i) => ({
          productId: i._id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
        })),
      };

      const { data: bill } = await createBill(payload);
      setLastBill(bill);

      // Close QR modal and clear cart
      setShowQRModal(false);
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setShowCheckout(false);
      toast.success(`🎉 Payment confirmed! Bill ${bill.invoiceNumber} completed & products sold!`);

      // Refresh product stock immediately
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete payment.');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 360px',
        height: 'calc(100vh - 64px)',
        overflow: 'hidden',
      }}
    >
      {/* ─── LEFT: Product Catalog ─────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '20px 20px 20px 24px', gap: 16 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#e2e8f0', marginBottom: 2 }}>Point of Sale</h1>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>
              {products.length} products · Click to add to cart
            </p>
          </div>
          <button
            onClick={fetchProducts}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px',
              borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 12, fontWeight: 500, transition: 'all 0.2s',
            }}
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input
            type="text"
            placeholder="Search products by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field"
            style={{ paddingLeft: 42 }}
            id="pos-search-input"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center' }}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Product Grid */}
        <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }}>
          {loadingProducts ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200 }}>
              <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <Package size={40} style={{ color: 'rgba(255,255,255,0.1)', margin: '0 auto 12px', display: 'block' }} />
              <p style={{ color: 'var(--color-text-muted)' }}>
                {search ? `No products found for "${search}"` : 'No products available. Add some in Admin Dashboard.'}
              </p>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                gap: 12,
              }}
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  inCart={cartMap.has(product._id)}
                  onAdd={addToCart}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ─── RIGHT: Cart Panel ─────────────────────────────────────────────── */}
      <div
        style={{
          background: 'rgba(255,255,255,0.02)',
          borderLeft: '1px solid rgba(255,255,255,0.07)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Cart Header */}
        <div
          style={{
            padding: '18px 20px 14px',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36, height: 36, background: 'linear-gradient(135deg, #ef4444, #facc15)',
                  borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.4)',
                }}
              >
                <ShoppingCart size={16} color="#ffffff" />
              </div>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 800, color: '#ffffff' }}>Current Cart</h2>
                <p style={{ fontSize: 12, color: '#facc15', fontWeight: 600 }}>
                  {cart.length} item{cart.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            {cart.length > 0 && (
              <button
                onClick={() => setCart([])}
                style={{
                  fontSize: 11, color: '#facc15', background: 'rgba(250,204,21,0.12)',
                  border: '1px solid rgba(250,204,21,0.35)', padding: '5px 10px', borderRadius: 7,
                  cursor: 'pointer', fontWeight: 700, transition: 'all 0.2s',
                }}
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {/* Cart Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          {cart.length === 0 ? (
            <div
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                height: '100%', gap: 12, opacity: 0.6,
              }}
            >
              <ShoppingCart size={40} color="#facc15" />
              <p style={{ fontSize: 13, color: '#e5e7eb', textAlign: 'center' }}>
                Cart is empty.<br />Click products to add them.
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p._id === item._id);
              return (
                <CartItem
                  key={item._id}
                  item={item}
                  onIncrease={increaseQty}
                  onDecrease={decreaseQty}
                  onRemove={removeItem}
                  maxQty={product?.quantity || Infinity}
                />
              );
            })
          )}
        </div>

        {/* Total & Checkout */}
        {cart.length > 0 && (
          <div
            style={{
              padding: '14px 16px 18px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              flexShrink: 0,
            }}
          >
            {/* Subtotals */}
            <div style={{ marginBottom: 12 }}>
              {cart.map((item) => (
                <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: '#e5e7eb' }}>
                    {item.name} × {item.quantity}
                  </span>
                  <span style={{ fontSize: 12, color: '#facc15', fontWeight: 600 }}>
                    ₹{fmt(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '14px 16px', background: 'rgba(220, 38, 38, 0.15)', borderRadius: 14,
                border: '1px solid rgba(239, 68, 68, 0.45)', marginBottom: 12,
                boxShadow: '0 4px 15px rgba(220, 38, 38, 0.25)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <IndianRupee size={18} color="#facc15" />
                <span style={{ fontWeight: 800, fontSize: 15, color: '#ffffff', letterSpacing: '0.3px' }}>Grand Total</span>
              </div>
              <span style={{ fontWeight: 900, fontSize: 24, color: '#facc15' }}>₹{fmt(grandTotal)}</span>
            </div>

            {/* Customer Info (toggleable) */}
            {!showCheckout ? (
              <button
                onClick={() => setShowCheckout(true)}
                id="proceed-checkout-btn"
                className="btn-primary"
                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 14, padding: '13px' }}
              >
                Proceed to Checkout
                <ChevronRight size={16} color="#facc15" />
              </button>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {/* Customer Name Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Customer Name (Optional)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomerName('Walk-in Customer');
                    }}
                    style={{
                      fontSize: 11,
                      color: '#facc15',
                      background: 'rgba(250,204,21,0.12)',
                      border: '1px solid rgba(250,204,21,0.35)',
                      padding: '3px 9px',
                      borderRadius: 6,
                      cursor: 'pointer',
                      fontWeight: 700,
                    }}
                  >
                    ⚡ Auto-fill Walk-in
                  </button>
                </div>

                {/* Customer Name */}
                <div style={{ position: 'relative' }}>
                  <User size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#facc15' }} />
                  <input
                    type="text"
                    placeholder="Customer Name (optional, defaults to Walk-in)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="input-field"
                    style={{
                      paddingLeft: 36,
                      fontSize: 13,
                    }}
                    id="customer-name-input"
                  />
                </div>

                {/* Buttons */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => setShowCheckout(false)}
                    style={{
                      flex: 0.35, padding: '12px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.15)',
                      background: 'rgba(255,255,255,0.06)', color: '#e5e7eb', cursor: 'pointer', fontSize: 13, fontWeight: 600,
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCompleteSale}
                    disabled={checkingOut}
                    id="complete-sale-btn"
                    style={{
                      flex: 1, padding: '12px', borderRadius: 10, border: 'none',
                      background: checkingOut ? 'rgba(220,38,38,0.4)' : 'linear-gradient(135deg, #ef4444, #dc2626)',
                      color: '#ffffff', cursor: checkingOut ? 'not-allowed' : 'pointer', fontSize: 14, fontWeight: 800,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'all 0.2s',
                      boxShadow: checkingOut ? 'none' : '0 4px 18px rgba(220,38,38,0.45)',
                    }}
                  >
                    {checkingOut ? (
                      <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Processing...</>
                    ) : (
                      <><CheckCircle2 size={16} color="#facc15" /> Complete Sale</>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Payment QR Modal Popup */}
      <PaymentQRModal
        isOpen={showQRModal}
        onClose={() => setShowQRModal(false)}
        grandTotal={grandTotal}
        customerName={customerName.trim() || 'Walk-in Customer'}
        itemsCount={cart.length}
        onConfirmPayment={handleConfirmPayment}
        processing={checkingOut}
      />
    </div>
  );
}
