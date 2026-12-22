import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, LayoutDashboard, LogOut, Zap, LogIn } from 'lucide-react';

export default function Navbar({ cartCount = 0 }) {
  const { isAuthenticated, admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      style={{
        background: 'rgba(20, 10, 10, 0.92)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(220, 38, 38, 0.25)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        className="max-w-screen-xl mx-auto px-4 sm:px-6"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}
      >
        {/* Logo */}
        <Link
          to="/"
          style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              background: '#ffffff',
              borderRadius: 10,
              padding: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(220, 38, 38, 0.45)',
              border: '1px solid rgba(255, 196, 0, 0.5)',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <img
              src="/logo.png"
              alt="BillWave Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          </div>
          <span
            style={{
              fontWeight: 900,
              fontSize: 19,
              background: 'linear-gradient(135deg, #ffffff, #facc15)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.5px',
            }}
          >
            BillWave
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* POS Button with Cart Count */}
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 10,
              textDecoration: 'none',
              fontSize: 14,
              fontWeight: 600,
              position: 'relative',
              background: isActive('/') ? 'rgba(220, 38, 38, 0.2)' : 'transparent',
              color: isActive('/') ? '#ffffff' : '#e5e7eb',
              border: isActive('/') ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid transparent',
              transition: 'all 0.2s ease',
            }}
          >
            <ShoppingCart size={16} color={isActive('/') ? '#facc15' : '#e5e7eb'} />
            <span>POS</span>
            {cartCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: '#ffffff',
                  fontSize: 10,
                  fontWeight: 800,
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '2px solid #0d0707',
                  boxShadow: '0 2px 6px rgba(220, 38, 38, 0.6)',
                }}
              >
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/admin/dashboard"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: 10,
                  textDecoration: 'none',
                  fontSize: 14,
                  fontWeight: 600,
                  background: isActive('/admin/dashboard') ? 'rgba(250, 204, 21, 0.18)' : 'transparent',
                  color: isActive('/admin/dashboard') ? '#facc15' : '#e5e7eb',
                  border: isActive('/admin/dashboard') ? '1px solid rgba(250, 204, 21, 0.4)' : '1px solid transparent',
                  transition: 'all 0.2s ease',
                }}
              >
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </Link>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 12px',
                  borderRadius: 10,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.12)',
                }}
              >
                <div
                  style={{
                    width: 28,
                    height: 28,
                    background: 'linear-gradient(135deg, #ef4444, #facc15)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#ffffff',
                  }}
                >
                  {admin?.username?.[0]?.toUpperCase() || 'A'}
                </div>
              </div>

              <button
                onClick={handleLogout}
                title="Logout"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 12px',
                  borderRadius: 10,
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  color: '#ffffff',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(239, 68, 68, 0.25)';
                  e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.6)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
                  e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.3)';
                }}
              >
                <LogOut size={15} color="#facc15" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link
              to="/admin/login"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 10,
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: 700,
                background: 'linear-gradient(135deg, rgba(239,68,68,0.2), rgba(250,204,21,0.2))',
                color: '#ffffff',
                border: '1px solid rgba(250, 204, 21, 0.35)',
                transition: 'all 0.2s ease',
              }}
            >
              <LogIn size={15} color="#facc15" />
              <span>Admin</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
