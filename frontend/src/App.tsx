import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { QuickPreviewModal } from "./components/QuickPreviewModal";
import { StoreProvider } from "./context/StoreContext";
import { AccountPage } from "./pages/AccountPage";
import { AdminPage } from "./pages/AdminPage";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage, CheckoutPayPage, CheckoutSuccessPage } from "./pages/CheckoutPage";
import { HomePage } from "./pages/HomePage";
import { AboutPage, ContactPage, LegalPage } from "./pages/InfoPages";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { PurchasesPage } from "./pages/PurchasesPage";
import { ShopPage } from "./pages/ShopPage";

export function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="min-h-screen flex flex-col bg-[#F8F9FC]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/checkout/pay" element={<CheckoutPayPage />} />
              <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/purchases" element={<PurchasesPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/legal/:doc" element={<LegalPage />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </main>
          <Footer />
          <QuickPreviewModal />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}

export default App;
