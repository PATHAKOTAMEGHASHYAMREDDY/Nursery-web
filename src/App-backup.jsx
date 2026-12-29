import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './shared/context/AuthContext';
import { CartProvider } from './shared/context/CartContext';
import { ToastProvider } from './shared/context/ToastContext';

// Route Guards
import CustomerRoute from './shared/guards/CustomerRoute';
import VendorRoute from './shared/guards/VendorRoute';

// Customer Pages
import HomePage from './pages/customer/HomePage';
import LoginPage from './customer/pages/auth/LoginPage';
import RegisterPage from './customer/pages/auth/RegisterPage';
import ProductListPage from './customer/pages/ProductListPage';
import ProductDetailPage from './customer/pages/ProductDetailPage';
import CategoryPage from './customer/pages/CategoryPage';
import SearchResultsPage from './customer/pages/SearchResultsPage';
import CartPage from './customer/pages/CartPage';

// Vendor Pages
import VendorLoginPage from './vendor/pages/auth/VendorLoginPage';
import DashboardPage from './pages/vendor/DashboardPage';

// Shared
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              {/* Public Customer Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/products" element={<ProductListPage />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/search" element={<SearchResultsPage />} />

              {/* Protected Customer Routes */}
              <Route path="/account/*" element={<CustomerRoute />}>
                {/* Account pages will be added in Phase 4 */}
              </Route>

              <Route path="/cart" element={<CustomerRoute><CartPage /></CustomerRoute>} />

              <Route path="/checkout" element={<CustomerRoute />}>
                {/* Checkout page will be added in Phase 3 */}
              </Route>

              {/* Vendor Routes */}
              <Route path="/vendor/login" element={<VendorLoginPage />} />
              
              <Route path="/vendor/*" element={<VendorRoute />}>
                <Route index element={<Navigate to="/vendor/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                {/* More vendor routes will be added in Phase 4 */}
              </Route>

              {/* 404 Not Found */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
