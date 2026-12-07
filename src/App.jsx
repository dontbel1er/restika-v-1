import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import PwaBar from "./components/PwaBar";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Login from "./pages/Login";
import Account from "./pages/Account";
import Product from "./pages/Product";
import AboutPage from "./pages/About";
import ReviewsPage from "./pages/Reviews";
import ContactsPage from "./pages/Contacts";
import ProjectsPage from "./pages/Projects";
import NewsPage from "./pages/News";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { AuthProvider } from "./context/AuthContext";
import { usePressFeedback } from "./hooks/usePressFeedback";
import { useAutoUpdate } from "./hooks/useAutoUpdate";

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
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <ScrollManager />
          <PwaBar variant="desktop" />
          <Header />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/catalog" element={<Catalog />} />
              <Route path="/catalog/:slug" element={<Catalog />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/wishlist" element={<Wishlist />} />
              <Route path="/login" element={<Login />} />
              <Route path="/account" element={<Account />} />
              <Route path="/product/:id" element={<Product />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/contacts" element={<ContactsPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
          <Footer />
          <PwaBar variant="mobile" />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
