import { Link } from 'react-router-dom';
import { useAuth } from '../../shared/hooks/useAuth';

const MobileMenu = ({ isOpen, onClose }) => {
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={onClose}
      />

      {/* Menu */}
      <div className="fixed top-0 right-0 h-full w-80 max-w-[85vw] bg-white shadow-xl z-50 transform transition-transform duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="font-semibold text-lg text-text">Menu</h2>
          <button
            onClick={onClose}
            className="p-3 hover:bg-cream-200 rounded-lg transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Close menu"
          >
            <svg className="w-6 h-6 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* User info */}
        {isAuthenticated && (
          <div className="p-4 bg-cream-100 border-b border-border">
            <p className="font-semibold text-sm text-text">{user?.fullName || user?.full_name}</p>
            <p className="text-xs text-text-muted">{user?.email}</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          <Link
            to="/"
            onClick={onClose}
            className="block px-4 py-3.5 text-base text-text-muted hover:bg-cream-100 hover:text-primary-500 rounded-lg transition-colors min-h-[44px] flex items-center"
          >
            Home
          </Link>
          <Link
            to="/shop"
            onClick={onClose}
            className="block px-4 py-3.5 text-base text-text-muted hover:bg-cream-100 hover:text-primary-500 rounded-lg transition-colors min-h-[44px] flex items-center"
          >
            Shop
          </Link>
          <Link
            to="/about"
            onClick={onClose}
            className="block px-4 py-3.5 text-base text-text-muted hover:bg-cream-100 hover:text-primary-500 rounded-lg transition-colors min-h-[44px] flex items-center"
          >
            About
          </Link>
          <Link
            to="/contact"
            onClick={onClose}
            className="block px-4 py-3.5 text-base text-text-muted hover:bg-cream-100 hover:text-primary-500 rounded-lg transition-colors min-h-[44px] flex items-center"
          >
            Contact
          </Link>
          <Link
            to="/track-order"
            onClick={onClose}
            className="block px-4 py-3.5 text-base text-text-muted hover:bg-cream-100 hover:text-primary-500 rounded-lg transition-colors min-h-[44px] flex items-center"
          >
            Track Order
          </Link>

          {isAuthenticated ? (
            <>
              <div className="border-t border-border my-2 pt-2">
                <Link
                  to="/account"
                  onClick={onClose}
                  className="block px-4 py-3.5 text-base text-text-muted hover:bg-cream-100 hover:text-primary-500 rounded-lg transition-colors min-h-[44px] flex items-center"
                >
                  My Account
                </Link>
                <Link
                  to="/account/orders"
                  onClick={onClose}
                  className="block px-4 py-3.5 text-base text-text-muted hover:bg-cream-100 hover:text-primary-500 rounded-lg transition-colors min-h-[44px] flex items-center"
                >
                  My Orders
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-3.5 text-base text-red-600 hover:bg-red-50 rounded-lg transition-colors min-h-[44px] flex items-center"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="border-t border-border my-2 pt-2">
              <Link
                to="/login"
                onClick={onClose}
                className="block px-4 py-3.5 text-base bg-primary-500 text-white text-center rounded-lg hover:bg-primary-600 transition-colors min-h-[44px] flex items-center justify-center font-medium"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={onClose}
                className="block px-4 py-3.5 text-base mt-2 border-2 border-primary-500 text-primary-500 text-center rounded-lg hover:bg-cream-100 transition-colors min-h-[44px] flex items-center justify-center font-medium"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </>
  );
};

export default MobileMenu;
