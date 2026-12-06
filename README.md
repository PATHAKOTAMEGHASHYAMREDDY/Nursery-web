# 🌿 Green Nursery - Frontend

A modern, responsive e-commerce platform for plant nursery with separate customer and vendor portals.

## 🚀 Tech Stack

- **React 19** - UI Library
- **Vite** - Build Tool & Dev Server
- **React Router v6** - Routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP Client
- **Context API** - State Management

## 📁 Project Structure

```
src/
├── assets/              # Images, icons, static files
├── components/
│   ├── customer/        # Customer-specific components
│   │   ├── CustomerLayout.jsx
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   └── MobileMenu.jsx
│   ├── vendor/          # Vendor-specific components
│   │   ├── VendorLayout.jsx
│   │   ├── Sidebar.jsx
│   │   └── TopBar.jsx
│   └── shared/          # Reusable components
│       ├── Button.jsx
│       ├── Input.jsx
│       ├── Modal.jsx
│       ├── Toast.jsx
│       ├── CustomerRoute.jsx
│       └── VendorRoute.jsx
├── contexts/            # React Context providers
│   ├── AuthContext.jsx
│   ├── CartContext.jsx
│   └── ToastContext.jsx
├── hooks/               # Custom React hooks
│   ├── useAuth.js
│   ├── useCart.js
│   ├── useToast.js
│   ├── usePagination.js
│   └── useDebounce.js
├── pages/
│   ├── customer/        # Customer pages
│   │   ├── HomePage.jsx
│   │   └── auth/
│   │       ├── LoginPage.jsx
│   │       └── RegisterPage.jsx
│   ├── vendor/          # Vendor pages
│   │   ├── DashboardPage.jsx
│   │   └── auth/
│   │       └── VendorLoginPage.jsx
│   └── NotFoundPage.jsx
├── utils/
│   └── api.js           # Axios configuration
├── App.jsx              # Main app with routing
└── main.jsx             # Entry point
```

## 🔧 Setup & Installation

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Backend server running on `http://localhost:5001`

### Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Environment**
   
   Create a `.env` file in the root directory:
   ```env
   VITE_API_BASE_URL=http://localhost:5001/api/v1
   VITE_APP_NAME=Green Nursery
   VITE_APP_DESCRIPTION=Your one-stop shop for plants and gardening supplies
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

   The app will be available at: `http://localhost:5173`

## 🎯 Features Implemented (Phase 2)

### ✅ Core Infrastructure
- React Router setup with protected routes
- Context API for global state management
- Axios instance with interceptors
- Authentication flow (login, register, logout)
- Role-based route guards (customer/vendor)

### ✅ Shared Components
- Button (variants: primary, secondary, danger, outline)
- Input (text, email, password, number, with validation)
- Textarea
- Select
- Modal (with animations)
- Loader & Spinner
- Toast notifications
- Pagination

### ✅ Custom Hooks
- `useAuth` - Authentication state and actions
- `useCart` - Shopping cart management
- `useToast` - Toast notifications
- `usePagination` - Pagination logic
- `useDebounce` - Input debouncing

### ✅ Customer Portal
- **Layout**: Header with search, cart, user menu + Footer
- **Auth Pages**: Login and Register with validation
- **Home Page**: Hero section, categories preview, featured products

### ✅ Vendor Portal
- **Layout**: Sidebar with 14 menu items + TopBar
- **Auth Page**: Vendor login
- **Dashboard**: Stats cards, quick actions, activity feed

## 🔐 Authentication

### Customer Authentication
- **Register**: `POST /api/v1/auth/register`
- **Login**: `POST /api/v1/auth/login`
- **Access**: Customer pages at `/`, `/account/*`, `/cart`, `/checkout`

### Vendor Authentication
- **Login**: `POST /api/v1/auth/vendor/login`
- **Test Credentials**:
  - Email: `vendor@nursery.com`
  - Password: `vendor123`
- **Access**: Vendor pages at `/vendor/*`

## 🛣️ Routes

### Public Routes
- `/` - Home page
- `/login` - Customer login
- `/register` - Customer registration
- `/vendor/login` - Vendor login

### Protected Customer Routes
- `/account/*` - Customer profile and orders
- `/cart` - Shopping cart
- `/checkout` - Checkout process

### Protected Vendor Routes
- `/vendor/dashboard` - Vendor dashboard
- More routes coming in Phase 4

## 🎨 Styling

- **Framework**: Tailwind CSS
- **Theme**: Green color scheme
- **Design**: Mobile-first responsive
- **Icons**: SVG icons inline

### Color Palette
- Primary: Green (`green-600`, `green-700`)
- Secondary: Gray shades
- Accent colors for different actions

## 📦 State Management

### AuthContext
Manages authentication state across the app.
```javascript
const { user, login, register, logout, loading } = useAuth();
```

### CartContext
Manages shopping cart state with localStorage persistence.
```javascript
const { 
  cart, 
  addToCart, 
  removeFromCart, 
  updateQuantity, 
  clearCart,
  cartCount,
  cartTotal 
} = useCart();
```

### ToastContext
Shows toast notifications for user feedback.
```javascript
const { showToast } = useToast();
showToast('Success message', 'success');
```

## 🧪 Testing the Application

### 1. Test Customer Registration
1. Go to `http://localhost:5173/register`
2. Fill in the registration form
3. Submit and verify redirect to home

### 2. Test Customer Login
1. Go to `http://localhost:5173/login`
2. Login with registered credentials
3. Verify authentication state

### 3. Test Vendor Login
1. Go to `http://localhost:5173/vendor/login`
2. Login with:
   - Email: `vendor@nursery.com`
   - Password: `vendor123`
3. Verify redirect to vendor dashboard

## 🔄 API Integration

All API calls use the configured axios instance from `src/utils/api.js`.

### Features
- Automatic JWT token injection
- Global error handling
- 401 handling (auto logout and redirect)
- Request/response interceptors

### Usage Example
```javascript
import api from '../utils/api';

// GET request
const response = await api.get('/products');

// POST request
const response = await api.post('/auth/login', { email, password });
```

## 🚧 Coming Next (Phase 3)

- Product listing and detail pages
- Category pages
- Shopping cart page
- Checkout flow
- User profile pages
- Order tracking
- Wishlist functionality

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🐛 Known Issues

- None at this stage

## 📄 License

Private project - All rights reserved

## 👥 Team

Built for Green Nursery E-commerce Platform

---

**Last Updated**: Phase 2 Completed
**Version**: 0.1.0
