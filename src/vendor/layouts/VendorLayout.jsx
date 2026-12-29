import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import PropTypes from 'prop-types';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import { NotificationProvider } from '../../shared/context/NotificationContext';

const VendorLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <NotificationProvider>
      <div className="vendor-area flex h-screen bg-gray-50">
        {/* Sidebar */}
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        {/* Main content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top bar */}
          <TopBar onMenuClick={() => setIsSidebarOpen(true)} />

          {/* Page content */}
          <main className="flex-1 overflow-y-auto p-4 lg:p-6">
            {children || <Outlet />}
          </main>
        </div>
      </div>
    </NotificationProvider>
  );
};

VendorLayout.propTypes = {
  children: PropTypes.node,
};

export default VendorLayout;
