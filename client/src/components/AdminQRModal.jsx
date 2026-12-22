import { useState, useEffect, useRef } from 'react';
import { X, QrCode, Upload, Check, Trash2, Loader2, Image as ImageIcon } from 'lucide-react';
import { getPaymentQR, updatePaymentQR } from '../services/api';
import toast from 'react-hot-toast';

export default function AdminQRModal({ isOpen, onClose }) {
  const [qrImage, setQrImage] = useState('');
  const [shopName, setShopName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchQR();
    }
  }, [isOpen]);

  const fetchQR = async () => {
    setLoading(true);
    try {
      const { data } = await getPaymentQR();
      if (data) {
        setQrImage(data.qrCodeImage || '');
        setShopName(data.shopName || '');
        setUpiId(data.upiId || '');
      }
    } catch {
      toast.error('Failed to load payment QR settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      return toast.error('Please select an image file (PNG, JPG, WEBP, etc.).');
    }

    if (file.size > 5 * 1024 * 1024) {
      return toast.error('Image size should be less than 5MB.');
    }

    const reader = new FileReader();
    reader.onload = () => {
      setQrImage(reader.result);
      toast.success('QR Code image selected! Click Save to apply.');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updatePaymentQR({
        qrCodeImage: qrImage,
        shopName: shopName.trim(),
        upiId: upiId.trim(),
      });
      toast.success('Payment QR Code updated successfully! 🎉');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save payment QR code.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = () => {
    setQrImage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    toast('QR Code cleared. Click Save to remove from billing.', { icon: 'ℹ️' });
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
        background: 'rgba(0,0,0,0.75)',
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #dc2626, #ffc400)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <QrCode size={20} color="#ffffff" />
            </div>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#ffffff', margin: 0 }}>
                Payment QR Code Settings
              </h2>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: 0 }}>
                This QR code image will appear at checkout for customer payment
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--color-text-muted)',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Loading QR settings...</p>
          </div>
        ) : (
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* QR Image Upload Box */}
            <div
              style={{
                border: '2px dashed rgba(255,196,0,0.35)',
                borderRadius: 16,
                padding: 20,
                textAlign: 'center',
                background: 'rgba(255,196,0,0.03)',
                position: 'relative',
              }}
            >
              {qrImage ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      background: 'white',
                      padding: 12,
                      borderRadius: 14,
                      boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                      maxWidth: 200,
                      maxHeight: 200,
                    }}
                  >
                    <img
                      src={qrImage}
                      alt="Payment QR Preview"
                      style={{ width: '100%', height: 'auto', objectFit: 'contain', display: 'block' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 8,
                        background: 'rgba(255,196,0,0.12)',
                        border: '1px solid rgba(255,196,0,0.3)',
                        color: '#ffc400',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Upload size={13} /> Change Image
                    </button>
                    <button
                      type="button"
                      onClick={handleRemove}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 8,
                        background: 'rgba(239,68,68,0.1)',
                        border: '1px solid rgba(239,68,68,0.25)',
                        color: '#f87171',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                    padding: '20px 0',
                  }}
                >
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: '50%',
                      background: 'rgba(255,196,0,0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ImageIcon size={26} color="#ffc400" />
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 14, color: '#ffffff', margin: '0 0 4px' }}>
                      Click to upload Payment QR Code Image
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: 0 }}>
                      Supports PNG, JPG, or WEBP (Max 5MB)
                    </p>
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </div>

            {/* Optional Shop Name / UPI ID */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6, textTransform: 'uppercase' }}>
                  Shop / Business Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. My Store"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="input-field"
                  style={{ fontSize: 13 }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6, textTransform: 'uppercase' }}>
                  UPI ID (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. shop@okaxis"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="input-field"
                  style={{ fontSize: 13 }}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  flex: 0.4,
                  padding: '11px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-primary"
                style={{
                  flex: 1,
                  padding: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: saving ? 'not-allowed' : 'pointer',
                }}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} style={{ animation: 'spin 0.7s linear infinite' }} />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check size={16} /> Save QR Code
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
