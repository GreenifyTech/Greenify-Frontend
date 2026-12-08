import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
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
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderHistory = lazy(() => import('./pages/OrderHistory'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const BouquetBuilder = lazy(() => import('./pages/BouquetBuilder'));
const AiDoctor = lazy(() => import('./pages/AiDoctor'));
const Profile = lazy(() => import('./pages/Profile'));
const PlantTips = lazy(() => import('./pages/PlantTips'));
const PlantMedicines = lazy(() => import('./pages/PlantMedicines'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Security = lazy(() => import('./pages/Security'));
const Terms = lazy(() => import('./pages/Terms'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Support = lazy(() => import('./pages/Support'));
const SupportTicket = lazy(() => import('./pages/SupportTicket'));

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminSupport = lazy(() => import('./pages/admin/AdminSupport'));
const AdminBouquets = lazy(() => import('./pages/admin/AdminBouquets'));
const AdminActivity = lazy(() => import('./pages/admin/AdminActivity'));
const AdminKnowledge = lazy(() => import('./pages/admin/AdminKnowledge'));
const AdminSellers = lazy(() => import('./pages/admin/AdminSellers'));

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
 <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading…</div>}>
 <Routes>
 {/* PUBLIC STORE ROUTES */}
 <Route path="/" element={<MainLayout />}>
 <Route index element={<Home />} />
 <Route path="products" element={<Products />} />
 <Route path="products/:id" element={<ProductDetails />} />
 <Route path="login" element={<Login />} />
 <Route path="register" element={<Register />} />
 <Route path="forgot-password" element={<ForgotPassword />} />
 <Route path="plant-tips" element={<PlantTips />} />
 <Route path="plant-medicines" element={<PlantMedicines />} />
 <Route path="support" element={<Support />} />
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
 <Route path="sellers" element={<AdminSellers />} />
 <Route path="users" element={<AdminUsers />} />
 <Route path="support" element={<AdminSupport />} />
 <Route path="bouquets" element={<AdminBouquets />} />
 <Route path="activity" element={<AdminActivity />} />
 <Route path="knowledge" element={<AdminKnowledge />} />
 </Route>
 </Routes>
 </Suspense>
 </BrowserRouter>
 </CartProvider>
 </AuthProvider>
 </LangProvider>
 );
}

export default App;
