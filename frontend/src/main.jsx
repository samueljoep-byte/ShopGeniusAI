
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";

import App from "./App.jsx";
import { WishlistProvider } from "./context/WishlistContext";
import { store } from "./app/store";
import { CartProvider } from "./context/CartContext";
import { CompareProvider } from "./context/CompareContext";
import { AuthProvider } from "./context/AuthContext";

import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <AuthProvider>
            <WishlistProvider>
          <CartProvider>
            <CompareProvider>
              <App />
            </CompareProvider>
          </CartProvider>
           </WishlistProvider>
        </AuthProvider>
      </BrowserRouter>
    </Provider>
  </StrictMode>
);

