import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import Category from "./pages/Category";
import Categories from "./pages/Categories";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Login from "./pages/Login";
import Account from "./pages/Account";
import Product from "./pages/Product";
import AboutPage from "./pages/About";
import ReviewsPage from "./pages/Reviews";
import ContactsPage from "./pages/Contacts";
import PortfolioPage from "./pages/Portfolio";
import PortfolioProject from "./pages/PortfolioProject";
import NewsPage from "./pages/News";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { AuthProvider } from "./context/AuthContext";
import { usePressFeedback } from "./hooks/usePressFeedback";
import { useAutoUpdate } from "./hooks/useAutoUpdate";
import { useServiceWorker } from "./hooks/useServiceWorker";

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return null;
}

export default function App() {
  usePressFeedback();
  useAutoUpdate();
  useServiceWorker();
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <ScrollManager />
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/catalog" element={<Categories />} />
              <Route path="/catalog/all" element={<Catalog />} />
              <Route path="/catalog/:slug" element={<Category />} />
              <Route path="/catalog/:slug/:series" element={<Catalog />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/login" element={<Login />} />
              <Route path="/account" element={<Account />} />
              <Route path="/product/:id" element={<Product />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/contacts" element={<ContactsPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/portfolio/:slug" element={<PortfolioProject />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
          <Footer />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
