import { lazy, Suspense } from 'react';
import ErrorBoundary from './components/common/ErrorBoundary';
import { BrowserRouter, Navigate, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LangProvider } from './context/LangContext';
import MainLayout from './components/common/MainLayout';
import AdminLayout from './components/common/AdminLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminRoute from './components/auth/AdminRoute';
import SellerRoute from './components/auth/SellerRoute';
import SellerDashboard from './pages/seller/SellerDashboard';
import SellerProducts from './pages/seller/SellerProducts';
import SellerProductForm from './pages/seller/SellerProductForm';
import SellerOrders from './pages/seller/SellerOrders';

// Public/Customer Pages
const Home = lazy(() => import('./pages/Home'));
const Products = lazy(() => import('./pages/Products'));
const About = lazy(() => import('./pages/About'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderHistory = lazy(() => import('./pages/OrderHistory'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const BouquetBuilder = lazy(() => import('./pages/BouquetBuilder'));
const AiDoctor = lazy(() => import('./pages/AiDoctor'));
const Sell = lazy(() => import('./pages/Sell'));
const Profile = lazy(() => import('./pages/Profile'));
const PlantTips = lazy(() => import('./pages/PlantTips'));
const PlantMedicines = lazy(() => import('./pages/PlantMedicines'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Security = lazy(() => import('./pages/Security'));
const Terms = lazy(() => import('./pages/Terms'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Support = lazy(() => import('./pages/Support'));
const Faq = lazy(() => import('./pages/Faq'));
const Shipping = lazy(() => import('./pages/Shipping'));
const NotFound = lazy(() => import('./pages/NotFound'));
const SupportTicket = lazy(() => import('./pages/SupportTicket'));

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminOrderDetail = lazy(() => import('./pages/admin/AdminOrderDetail'));
const AdminShipping = lazy(() => import('./pages/admin/AdminShipping'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminSupport = lazy(() => import('./pages/admin/AdminSupport'));
const AdminBouquets = lazy(() => import('./pages/admin/AdminBouquets'));
const AdminActivity = lazy(() => import('./pages/admin/AdminActivity'));
const AdminKnowledge = lazy(() => import('./pages/admin/AdminKnowledge'));
const AdminSellers = lazy(() => import('./pages/admin/AdminSellers'));


/**
 * The first paint while a route chunk loads. Same palette, same grid as the shop,
 * no words: a visitor should see the page arriving, not another application.
 */
const PageSkeleton = () => (
  <div aria-busy="true" aria-live="polite" className="mx-auto max-w-[1200px] px-5 py-12 sm:px-6 lg:px-8">
    <span className="sr-only">Loading</span>
    <div className="h-3 w-24 rounded-[2px] bg-surface-2" />
    <div className="mt-5 h-9 w-2/3 max-w-sm rounded-[2px] bg-surface-2" />
    <div className="mt-3 h-4 w-1/2 max-w-xs rounded-[2px] bg-surface-2" />
    <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div key={i} className="rounded-[3px] border border-line bg-surface p-3">
          <div className="aspect-[4/3] w-full rounded-[2px] bg-surface-2" />
          <div className="mt-3 h-3 w-3/4 rounded-[2px] bg-surface-2" />
          <div className="mt-2 h-3 w-1/3 rounded-[2px] bg-surface-2" />
        </div>
      ))}
    </div>
  </div>
);

const Guarded = ({ children }) => {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
};

function App() {
 return (
 <LangProvider>
 <AuthProvider>
 <CartProvider>
 <BrowserRouter>
 <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: 'var(--toast-bg)',
              color: 'var(--toast-color)',
              border: '1px solid var(--toast-border)',
              borderRadius: '0.75rem',
              padding: '12px 16px',
              fontWeight: 500,
            },
            success: { iconTheme: { primary: 'var(--sprout)', secondary: 'var(--surface)' } },
            error: { iconTheme: { primary: 'var(--danger)', secondary: 'var(--surface)' } },
          }}
        />
 <Guarded>
 <Suspense fallback={<PageSkeleton />}>
 <Routes>
 {/* PUBLIC STORE ROUTES */}
 <Route path="/" element={<MainLayout />}>
 <Route index element={<Home />} />
 <Route path="products" element={<Products />} />
        <Route path="sell" element={<Sell />} />
 <Route path="about" element={<About />} />
 <Route path="products/:id" element={<ProductDetails />} />
 <Route path="login" element={<Login />} />
 <Route path="register" element={<Register />} />
 <Route path="forgot-password" element={<ForgotPassword />} />
            {/* The link a reset email points at: the address and the code ride in the query string, so the customer only chooses a password. */}
            <Route path="reset-password" element={<ResetPassword />} />
 <Route path="plant-tips" element={<PlantTips />} />
 <Route path="plant-medicines" element={<PlantMedicines />} />
          {/* The name this page had in an older link. */}
          <Route path="medicine-cabinet" element={<Navigate to="/plant-medicines" replace />} />
          <Route path="*" element={<NotFound />} />
 <Route path="support" element={<Support />} />
 <Route path="faq" element={<Faq />} />
 <Route path="shipping" element={<Shipping />} />
 <Route path="terms" element={<Terms />} />
 <Route path="privacy" element={<Privacy />} />
 <Route path="security" element={<Security />} />
 
 {/* PROTECTED CUSTOMER ROUTES */}
 <Route path="cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
 <Route path="checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
 <Route path="orders" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />
 <Route path="orders/:id" element={<ProtectedRoute><OrderDetail /></ProtectedRoute>} />
 <Route path="bouquets" element={<ProtectedRoute><BouquetBuilder /></ProtectedRoute>} />
 <Route path="ai-doctor" element={<AiDoctor />} />
 <Route path="support/:id" element={<ProtectedRoute><SupportTicket /></ProtectedRoute>} />
 <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
 <Route path="seller" element={<SellerRoute><SellerDashboard /></SellerRoute>} />
 <Route path="seller/products" element={<SellerRoute><SellerProducts /></SellerRoute>} />
 <Route path="seller/products/new" element={<SellerRoute><SellerProductForm /></SellerRoute>} />
 <Route path="seller/products/:id/edit" element={<SellerRoute><SellerProductForm /></SellerRoute>} />
 <Route path="seller/orders" element={<SellerRoute><SellerOrders /></SellerRoute>} />
 </Route>

 {/* ADMIN ROUTES */}
 <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
 <Route index element={<AdminDashboard />} />
 <Route path="products" element={<AdminProducts />} />
 <Route path="categories" element={<AdminCategories />} />
 <Route path="orders" element={<AdminOrders />} />
            <Route path="orders/:id" element={<AdminOrderDetail />} />
 <Route path="shipping" element={<AdminShipping />} />
 <Route path="sellers" element={<AdminSellers />} />
 <Route path="users" element={<AdminUsers />} />
 <Route path="support" element={<AdminSupport />} />
 <Route path="bouquets" element={<AdminBouquets />} />
 <Route path="activity" element={<AdminActivity />} />
 <Route path="knowledge" element={<AdminKnowledge />} />
 </Route>
 </Routes>
 </Suspense>
 </Guarded>
 </BrowserRouter>
 </CartProvider>
 </AuthProvider>
 </LangProvider>
 );
}

export default App;
