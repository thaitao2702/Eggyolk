import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAppSelector } from "./hooks/useStore";

// Import components
import Layout from "./components/Layout";
import LoadingProvider from "./components/LoadingProvider";

// Import pages
import HomePage from "./pages/Home";
import CartPage from "./pages/Cart";
import MenuPage from "./pages/MenuNew";
import StorePage from "./pages/Store";
import StoreDetailPage from "./pages/StoreDetail";
import SearchPage from "./pages/Search";
import ProductDetailPage from "./pages/ProductDetail";
import OrderPage from "./pages/Order";
import OrderPaymentPage from "./pages/OrderPayment";
import OrderSuccessPage from "./pages/OrderSuccess";
import ProfileEditPage from "./pages/ProfileEdit";
import TermPage from "./pages/Term";
import PrivacyPage from "./pages/Privacy";
import WrongQrPage from "./pages/WrongQr";
import HomeProductCategoryPage from "./pages/HomeProductCategory";

// Auth pages
import LoginPage from "./pages/auth/Login";
import RegisterPage from "./pages/auth/Register";
import RegisterSuccessPage from "./pages/auth/RegisterSuccess";

// Address pages
import AddressListPage from "./pages/address/AddressList";
import AddressAddPage from "./pages/address/AddressAdd";
import AddressEditPage from "./pages/address/AddressEdit";

// Promotion pages
import MembershipPage from "./pages/promotion/Membership";
import MembershipRankPage from "./pages/promotion/MembershipRank";

// Order pages
import OrderHistoryPage from "./pages/order/OrderHistory";
import OrderDetailPage from "./pages/order/OrderDetail";

// Policy pages
import PolicyPage from "./pages/policy/Policy";

import { isQrExpired } from "./utils";

function App() {
  return (
    <Router>
      <LoadingProvider>
        <Layout>
          <Routes>
            {/* Main routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/store" element={<StorePage />} />
            <Route path="/store/:id" element={<StoreDetailPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/order" element={<OrderPage />} />
            <Route path="/order-payment" element={<OrderPaymentPage />} />
            <Route path="/order-success/:id" element={<OrderSuccessPage />} />
            <Route path="/profile-edit" element={<ProfileEditPage />} />
            <Route path="/term" element={<TermPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/wrong-qr" element={<WrongQrPage />} />
            <Route
              path="/home-product-category"
              element={<HomeProductCategoryPage />}
            />

            {/* Auth routes */}
            <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/auth/register" element={<RegisterPage />} />
            <Route
              path="/auth/register-success"
              element={<RegisterSuccessPage />}
            />

            {/* Address routes */}
            <Route path="/address" element={<AddressListPage />} />
            <Route path="/address/add" element={<AddressAddPage />} />
            <Route path="/address/edit/:id" element={<AddressEditPage />} />

            {/* Promotion routes */}
            <Route path="/promotion/membership" element={<MembershipPage />} />
            <Route
              path="/promotion/membership-rank"
              element={<MembershipRankPage />}
            />

            {/* Order routes */}
            <Route path="/order/history" element={<OrderHistoryPage />} />
            <Route path="/order/detail/:id" element={<OrderDetailPage />} />

            {/* Policy routes */}
            <Route path="/policy" element={<PolicyPage />} />

            {/* Redirect unknown routes to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </LoadingProvider>
    </Router>
  );
}

export default App;
