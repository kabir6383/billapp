import { useState, useEffect } from 'react';
import { X, CheckCircle2, QrCode, IndianRupee, Loader2, AlertCircle } from 'lucide-react';
import { getPaymentQR } from '../services/api';

export default function PaymentQRModal({
  isOpen,
  onClose,
  grandTotal,
  customerName,
  itemsCount,
  onConfirmPayment,
  processing,
}) {
  const [qrData, setQrData] = useState(null);
  const [loadingQR, setLoadingQR] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoadingQR(true);
      getPaymentQR()
        .then(({ data }) => setQrData(data))
        .catch(() => setQrData(null))
        .finally(() => setLoadingQR(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const formattedAmount = Number(grandTotal || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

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
        background: 'rgba(0,0,0,0.8)',
        backdropFilter: 'blur(10px)',
      }}
      onClick={(e) => !processing && e.target === e.currentTarget && onClose()}
    >
      <div
        className="animate-fade-in-up"
        style={{
          background: 'linear-gradient(135deg, #180e0e, #241414)',
          border: '1px solid rgba(239, 68, 68, 0.35)',
          borderRadius: 24,
          padding: 28,
          width: '100%',
          maxWidth: 440,
          boxShadow: '0 30px 60px rgba(0,0,0,0.7), 0 0 30px rgba(220, 38, 38, 0.2)',
          position: 'relative',
          textAlign: 'center',
        }}
      >
        {/* Close Button */}
        {!processing && (
          <button
            onClick={onClose}
            style={{
              position: 'absolute',
              top: 18,
              right: 18,
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#e5e7eb',
              transition: 'all 0.2s',
            }}
          >
            <X size={16} />
          </button>
        )}

        {/* ─── TOP: Bill Total Amount ────────────────────────────────────────── */}
        <div style={{ marginBottom: 20 }}>
          <span
            style={{
              display: 'inline-block',
              fontSize: 12,
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              color: '#facc15',
              background: 'rgba(250, 204, 21, 0.15)',
              border: '1px solid rgba(250, 204, 21, 0.35)',
              padding: '4px 14px',
              borderRadius: 20,
              marginBottom: 10,
            }}
          >
            Payment Due
          </span>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              fontSize: 40,
              fontWeight: 900,
              color: '#ffffff',
              letterSpacing: '-1px',
            }}
          >
            <IndianRupee size={34} color="#facc15" style={{ strokeWidth: 3 }} />
            <span>{formattedAmount}</span>
          </div>

          <p style={{ fontSize: 13, color: '#e5e7eb', marginTop: 6, margin: 0 }}>
            Customer: <strong style={{ color: '#ffffff' }}>{customerName || 'Walk-in Customer'}</strong>
            {' · '}
            <span style={{ color: '#facc15', fontWeight: 600 }}>{itemsCount} item{itemsCount !== 1 ? 's' : ''}</span>
          </p>
        </div>

        {/* ─── MIDDLE: QR Code Image ─────────────────────────────────────────── */}
        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 20,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 22,
          }}
        >
          {loadingQR ? (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="spinner" style={{ width: 36, height: 36 }} />
            </div>
          ) : qrData?.qrCodeImage ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  background: 'white',
                  padding: 14,
                  borderRadius: 16,
                  boxShadow: '0 12px 30px rgba(0,0,0,0.4)',
                  maxWidth: 230,
                  maxHeight: 230,
                  border: '2px solid #ef4444',
                }}
              >
                <img
                  src={qrData.qrCodeImage}
                  alt="Shop Payment QR Code"
                  style={{ width: '100%', height: 'auto', display: 'block', borderRadius: 8 }}
                />
              </div>

              {qrData.shopName && (
                <p style={{ fontSize: 15, fontWeight: 800, color: '#ffffff', margin: '4px 0 0' }}>
                  {qrData.shopName}
                </p>
              )}
              {qrData.upiId && (
                <p style={{ fontSize: 12, color: '#facc15', fontWeight: 600, margin: 0 }}>
                  UPI: <strong>{qrData.upiId}</strong>
                </p>
              )}
            </div>
          ) : (
            /* Default Styled QR Placeholder */
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '16px 8px' }}>
              <div
                style={{
                  width: 180,
                  height: 180,
                  background: 'white',
                  borderRadius: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 16,
                  boxShadow: '0 12px 30px rgba(0,0,0,0.4)',
                  position: 'relative',
                  border: '2px solid #ef4444',
                }}
              >
                <QrCode size={130} color="#0f0707" />
                <span style={{ fontSize: 10, fontWeight: 900, color: '#dc2626', marginTop: 4, letterSpacing: '1px' }}>
                  UPI SCANNER
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11,
                  color: '#facc15',
                  background: 'rgba(250,204,21,0.12)',
                  padding: '6px 12px',
                  borderRadius: 8,
                  border: '1px solid rgba(250,204,21,0.3)',
                  fontWeight: 600,
                }}
              >
                <AlertCircle size={13} style={{ flexShrink: 0 }} />
                <span>Admin can upload shop QR image in Admin Dashboard</span>
              </div>
            </div>
          )}

          <p style={{ fontSize: 12, color: '#e5e7eb', marginTop: 12, marginBottom: 0 }}>
            Scan with any UPI app (GPay, PhonePe, Paytm)
          </p>
        </div>

        {/* ─── BOTTOM: Payment Completed Button ─────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={onConfirmPayment}
            disabled={processing}
            id="payment-completed-btn"
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: 14,
              border: 'none',
              background: processing
                ? 'rgba(220,38,38,0.4)'
                : 'linear-gradient(135deg, #ef4444, #dc2626)',
              color: '#ffffff',
              cursor: processing ? 'not-allowed' : 'pointer',
              fontSize: 16,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: processing ? 'none' : '0 8px 24px rgba(220, 38, 38, 0.45)',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            {processing ? (
              <>
                <Loader2 size={18} style={{ animation: 'spin 0.7s linear infinite' }} />
                Finalizing Sale...
              </>
            ) : (
              <>
                <CheckCircle2 size={19} color="#facc15" />
                Payment Completed
              </>
            )}
          </button>

          {!processing && (
            <button
              onClick={onClose}
              style={{
                width: '100%',
                padding: '10px',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.08)',
                background: 'transparent',
                color: 'var(--color-text-muted)',
                cursor: 'pointer',
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              Cancel / Back to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
