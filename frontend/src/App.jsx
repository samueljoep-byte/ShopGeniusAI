
import { Routes, Route } from "react-router-dom";

import AdminInventory from "./pages/AdminInventory";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import WishlistPage from "./pages/WishlistPage";
import AdminOrders from "./pages/AdminOrders";
import AdminProducts from "./pages/AdminProducts";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import CartPage from "./pages/CartPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
import Chatbot from "./components/Chatbot";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminCustomers from "./pages/AdminCustomers";
import AdminReturns from "./pages/AdminReturns";
import ComparePage from "./pages/ComparePage";
import CompareBar from "./components/CompareBar";

import { CompareProvider } from "./context/CompareContext";
import { useCart } from "./hooks/useCart";

import "./App.css";

function App() {
  const { cartCount } = useCart();

  return (
    <CompareProvider>
      <div className="app">
        <Navbar cartCount={cartCount} />

        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/admin/products"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminProducts />
              </ProtectedRoute>
            }
          />

          <Route path="/products" element={<Products />} />

          <Route path="/compare" element={<ComparePage />} />

          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/inventory"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminInventory />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminAnalytics />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/customers"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminCustomers />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/returns"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminReturns />
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/orders"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminOrders />
              </ProtectedRoute>
            }
          />

          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute>
                <OrderDetails />
              </ProtectedRoute>
            }
          />

          <Route
            path="/products/:id"
            element={<ProductDetails />}
          />

          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <CartPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/wishlist"
            element={
              <ProtectedRoute>
                <WishlistPage />
              </ProtectedRoute>
            }
          />

          <Route path="/login" element={<Login />} />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route path="*" element={<NotFound />} />
        </Routes>

        <footer className="footer">
          <p>© 2026 ShopGenius AI. All rights reserved.</p>
        </footer>

        <CompareBar />
        <Chatbot />
      </div>
    </CompareProvider>
  );
}

export default App;
