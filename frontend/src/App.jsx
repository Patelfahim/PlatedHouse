import { Routes, Route } from 'react-router-dom';

import Layout from './components/layout/Layout';
import { ProtectedRoute, AdminRoute } from './components/common/ProtectedRoute';

// Public pages
import Home from './pages/Home';
import ShopAll from './pages/ShopAll';
import CollectionsLanding from './pages/CollectionsLanding';
import CategoryPage from './pages/CategoryPage';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Wishlist from './pages/Wishlist';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import OurStory from './pages/OurStory';
import Contact from './pages/Contact';
import FlashSales from './pages/FlashSales';
import Bespoke from './pages/Bespoke';
import NotFound from './pages/NotFound';

// Account pages
import AccountLayout from './pages/account/AccountLayout';
import Profile from './pages/account/Profile';
import MyOrders from './pages/account/MyOrders';
import OrderDetail from './pages/account/OrderDetail';
import Addresses from './pages/account/Addresses';
import ReturnRequest from './pages/account/ReturnRequest';
import MyBespoke from './pages/account/MyBespoke';
import LoyaltyPoints from './pages/account/LoyaltyPoints';

// Admin pages
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminProductForm from './pages/admin/AdminProductForm';
import AdminCategories from './pages/admin/AdminCategories';
import AdminOrders from './pages/admin/AdminOrders';
import AdminOrderDetail from './pages/admin/AdminOrderDetail';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminReturns from './pages/admin/AdminReturns';
import AdminBespoke from './pages/admin/AdminBespoke';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminEmailBlast from './pages/admin/AdminEmailBlast';

export default function App() {
  return (
    <Routes>
      {/* Public storefront */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<ShopAll />} />
        <Route path="/collections" element={<CollectionsLanding />} />
        <Route path="/collections/:slug" element={<CategoryPage />} />
        <Route path="/product/:slug" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/flash-sales" element={<FlashSales />} />
        <Route path="/bespoke" element={<Bespoke />} />
        <Route path="/our-story" element={<OurStory />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Protected customer routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success/:id" element={<OrderSuccess />} />
          <Route path="/account" element={<AccountLayout />}>
            <Route index element={<Profile />} />
            <Route path="profile" element={<Profile />} />
            <Route path="orders" element={<MyOrders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="orders/:orderId/return" element={<ReturnRequest />} />
            <Route path="addresses" element={<Addresses />} />
            <Route path="bespoke" element={<MyBespoke />} />
            <Route path="loyalty" element={<LoyaltyPoints />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin panel */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminProductForm />} />
          <Route path="products/:id/edit" element={<AdminProductForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetail />} />
          <Route path="returns" element={<AdminReturns />} />
          <Route path="bespoke" element={<AdminBespoke />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="email-blast" element={<AdminEmailBlast />} />
        </Route>
      </Route>
    </Routes>
  );
}
