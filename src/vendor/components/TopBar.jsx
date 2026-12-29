import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../shared/hooks/useAuth';
import NotificationDropdown from './NotificationDropdown';

const TopBar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/vendor/login');
  };

  return (
    <div className="bg-white border-b border-secondary-200 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-secondary-100 rounded-lg transition-colors"
        >
          <svg className="w-6 h-6 text-secondary-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Title */}
        <h2 className="text-lg font-semibold text-secondary-900">Vendor Dashboard</h2>

        {/* User menu */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <NotificationDropdown />

          {/* User info */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-secondary-900">{user?.full_name || user?.fullName}</p>
              <p className="text-xs text-secondary-600">{user?.role}</p>
            </div>
            <span
              aria-hidden="true"
              className="hidden sm:flex w-9 h-9 rounded-full bg-primary-500 text-white text-sm font-semibold items-center justify-center"
            >
              {(user?.full_name || user?.fullName || 'V').charAt(0).toUpperCase()}
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
