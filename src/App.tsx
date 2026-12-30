import { useCallback, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { AppContext, type RfqPrefill } from './AppContext';
import { I18nProvider } from './i18n';
import { FontSizeProvider } from './fontSize';
import Header from './components/Header';
import Footer from './components/Footer';
import RfqModal from './components/RfqModal';
import AnnouncementBar from './components/AnnouncementBar';
import Home from './pages/Home';
import BuyerLeads from './pages/BuyerLeads';
import Suppliers from './pages/Suppliers';
import TradeDesk from './pages/TradeDesk';
import Categories from './pages/Categories';
import ProductDetail from './pages/ProductDetail';
import AdminPage from './admin/AdminPage';
import { AdminDataProvider } from './admin/AdminDataContext';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function FooterGate() {
  const { pathname } = useLocation();
  return <Footer compact={pathname !== '/'} />;
}

function Toast({ toast, onClose }: { toast: { id: number; message: string } | null; onClose: () => void }) {
  if (!toast) return null;
  return (
    <div className="toast" role="status" aria-live="polite" key={toast.id}>
      <CheckCircle2 size={19} />
      <span>{toast.message}</span>
      <button type="button" aria-label="Dismiss notification" onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const [rfq, setRfq] = useState<{ open: boolean; prefill?: RfqPrefill }>({ open: false });
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const [basketCount, setBasketCount] = useState(0);

  useEffect(() => {
    try {
      const stored = Number(localStorage.getItem('shopp2p_basket') || '2');
      setBasketCount(Number.isFinite(stored) && stored >= 0 ? stored : 2);
    } catch {
      setBasketCount(2);
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message: string) => {
    setToast({ id: Date.now(), message });
  }, []);

  const openRfq = useCallback((prefill?: RfqPrefill) => {
    setRfq({ open: true, prefill });
  }, []);

  const addToBasket = useCallback(() => {
    setBasketCount((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem('shopp2p_basket', String(next));
      } catch {
        // ignore storage failure
      }
      return next;
    });
  }, []);

  const ctx = useMemo(
    () => ({ openRfq, showToast, basketCount, addToBasket }),
    [openRfq, showToast, basketCount, addToBasket],
  );

  return (
    <AppContext.Provider value={ctx}>
      <ScrollManager />
      {!isAdmin && (
        <>
          <AnnouncementBar />
          <Header />
        </>
      )}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/buyer-leads" element={<BuyerLeads />} />
        <Route path="/suppliers" element={<Suppliers />} />
        <Route path="/trade-desk" element={<TradeDesk />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isAdmin && <FooterGate />}
      <RfqModal open={rfq.open} prefill={rfq.prefill} onClose={() => setRfq({ open: false })} />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </AppContext.Provider>
  );
}

export default function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '');
  return (
    <BrowserRouter basename={basename || undefined}>
      <I18nProvider>
        <FontSizeProvider>
          <AdminDataProvider>
            <AppShell />
          </AdminDataProvider>
        </FontSizeProvider>
      </I18nProvider>
    </BrowserRouter>
  );
}
