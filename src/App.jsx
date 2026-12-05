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

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));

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
 background: 'var(--toast-bg, #fff)',
 color: 'var(--toast-color, #0f172a)',
 boxShadow: '0 10px 25px -5px rgba(21, 128, 61, 0.1), 0 8px 10px -6px rgba(21, 128, 61, 0.1)',
 borderRadius: '1.25rem',
 border: '1px solid var(--toast-border, #f1f5f9)',
 padding: '16px 24px',
 fontWeight: '600'
 },
 success: {
 iconTheme: {
 primary: '#15803d',
 secondary: '#fff',
 },
 },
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
 <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
 </Route>

 {/* ADMIN ROUTES */}
 <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
 <Route index element={<AdminDashboard />} />
 <Route path="products" element={<AdminProducts />} />
 <Route path="categories" element={<AdminCategories />} />
 <Route path="orders" element={<AdminOrders />} />
 <Route path="users" element={<AdminUsers />} />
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
