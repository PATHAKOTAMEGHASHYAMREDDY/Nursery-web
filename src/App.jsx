import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './shared/context/AuthContext';
import { CartProvider } from './shared/context/CartContext';
import { WishlistProvider } from './shared/context/WishlistContext';
import { ToastProvider } from './shared/context/ToastContext';
import { CheckoutProvider } from './shared/context/CheckoutContext';
import ScrollToTop from './shared/components/ScrollToTop';

// Route Guards
import CustomerRoute from './shared/guards/CustomerRoute';
import VendorRoute from './shared/guards/VendorRoute';

// Customer Pages
import HomePage from './pages/customer/HomePage';
import LoginPage from './customer/pages/auth/LoginPage';
import OTPRegisterPage from './customer/pages/auth/OTPRegisterPage';
import ForgotPasswordPage from './customer/pages/auth/ForgotPasswordPage';
import ProductListPage from './customer/pages/ProductListPage';
import ProductDetailPage from './customer/pages/ProductDetailPage';
import CategoryPage from './customer/pages/CategoryPage';
import SearchResultsPage from './customer/pages/SearchResultsPage';
import CartPage from './customer/pages/CartPage';
import WishlistPage from './customer/pages/WishlistPage';
import CheckoutPage from './customer/pages/CheckoutPage';
import OrderSuccessPage from './customer/pages/OrderSuccessPage';
import OrderFailedPage from './customer/pages/OrderFailedPage';
import ShopPage from './customer/pages/ShopPage';
import AboutPage from './customer/pages/AboutPage';
import ContactPage from './customer/pages/ContactPage';
import RefundPolicyPage from './customer/pages/RefundPolicyPage';
import ShippingPolicyPage from './customer/pages/ShippingPolicyPage';
import PrivacyPolicyPage from './customer/pages/PrivacyPolicyPage';
import TermsPage from './customer/pages/TermsPage';
import TrackOrderPage from './customer/pages/TrackOrderPage';

// Account Pages
import AccountLayout from './customer/layouts/AccountLayout';
import AccountDashboard from './customer/pages/account/AccountDashboard';
import ProfilePage from './customer/pages/account/ProfilePage';
import OrdersPage from './customer/pages/account/OrdersPage';
import OrderDetailPage from './customer/pages/account/OrderDetailPage';
import AddressesPage from './customer/pages/account/AddressesPage';
import ChangePasswordPage from './customer/pages/account/ChangePasswordPage';

// Vendor Pages
import VendorLoginPage from './vendor/pages/auth/VendorLoginPage';
import DashboardPage from './pages/vendor/DashboardPage';
import ProductsPage from './vendor/pages/ProductsPage';
import AddProductPage from './vendor/pages/AddProductPage';
import EditProductPage from './vendor/pages/EditProductPage';
import CategoriesPage from './vendor/pages/CategoriesPage';
import InventoryPage from './vendor/pages/InventoryPage';
import VendorOrdersPage from './vendor/pages/OrdersPage';
import VendorOrderDetailPage from './vendor/pages/OrderDetailPage';
import PaymentsPage from './vendor/pages/PaymentsPage';
import CustomersPage from './vendor/pages/CustomersPage';
import CouponsPage from './vendor/pages/CouponsPage';
import ReviewsPage from './vendor/pages/ReviewsPage';
import BannersPage from './vendor/pages/BannersPage';
import MessagesPage from './vendor/pages/MessagesPage';
import VendorLayout from './vendor/layouts/VendorLayout';

// Shared
import NotFoundPage from './pages/NotFoundPage';
import TestAPIPage from './pages/TestAPI';

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <ScrollToTop />
      <ToastProvider>
        <AuthProvider>
          <WishlistProvider>
            <CartProvider>
              <Routes>
              {/* Public Customer Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
              <Route path="/refund-policy" element={<RefundPolicyPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-conditions" element={<TermsPage />} />
              <Route path="/track-order" element={<TrackOrderPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<OTPRegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/products" element={<ProductListPage />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/search" element={<SearchResultsPage />} />

              {/* Guests can see their cart and wishlist; login is asked at checkout */}
              <Route path="/cart" element={<CartPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />

              {/* Protected Customer Routes */}
              <Route path="/account/*" element={<CustomerRoute><AccountLayout /></CustomerRoute>}>
                <Route index element={<AccountDashboard />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="orders/:orderId" element={<OrderDetailPage />} />
                <Route path="addresses" element={<AddressesPage />} />
                <Route path="change-password" element={<ChangePasswordPage />} />
              </Route>

              {/* API Test Page (Development Only) */}
              {import.meta.env.DEV && <Route path="/test-api" element={<TestAPIPage />} />}

              <Route
                path="/checkout"
                element={
                  <CustomerRoute>
                    <CheckoutProvider>
                      <CheckoutPage />
                    </CheckoutProvider>
                  </CustomerRoute>
                }
              />

              <Route path="/order-success/:orderNumber" element={<OrderSuccessPage />} />
              <Route path="/order-failed" element={<OrderFailedPage />} />

              {/* Vendor Routes */}
              <Route path="/vendor/login" element={<VendorLoginPage />} />
              
              <Route path="/vendor/*" element={<VendorRoute children={<VendorLayout />} />}>
                <Route index element={<Navigate to="/vendor/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="products/add" element={<AddProductPage />} />
                <Route path="products/edit/:id" element={<EditProductPage />} />
                <Route path="categories" element={<CategoriesPage />} />
                <Route path="inventory" element={<InventoryPage />} />
                <Route path="orders" element={<VendorOrdersPage />} />
                <Route path="orders/:id" element={<VendorOrderDetailPage />} />
                <Route path="payments" element={<PaymentsPage />} />
                <Route path="customers" element={<CustomersPage />} />
                <Route path="coupons" element={<CouponsPage />} />
                <Route path="reviews" element={<ReviewsPage />} />
                <Route path="banners" element={<BannersPage />} />
                <Route path="messages" element={<MessagesPage />} />
              </Route>

              {/* 404 Not Found */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </CartProvider>
        </WishlistProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
