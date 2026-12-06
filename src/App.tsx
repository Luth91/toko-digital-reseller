import React, {useCallback, useEffect, useState} from 'react';
import {Settings} from 'lucide-react';
import type {
  AppView,
  AuthCredentials,
  AuthUser,
  CategoryItem,
  ProductItem,
  StoreDesign,
} from './types/store';
import {
  fetchStorefront,
  getActiveStoreSlugFromUrl,
  getGasApiUrl,
  updateUrlStoreSlug,
} from './services/gasApi';
import {getContrastTextColor, sanitizeHexColor, sanitizeSlug} from './utils/security';
import {TopHeader} from './components/TopHeader';
import {SidebarNav} from './components/SidebarNav';
import {StorefrontView} from './components/StorefrontView';
import {LoginView} from './components/LoginView';
import {DashboardView} from './components/DashboardView';
import {GasConfigModal} from './components/GasConfigModal';

const DEFAULT_DESIGN: StoreDesign = {
  slug_toko: 'pusat',
  nama_toko: 'Etalase Digital',
  tagline: 'Platform Katalog Produk Digital Multi-Tenant White-Label',
  warna_utama: '#131B2E',
  warna_aksen: '#4AF626',
  logo_url: '',
  background_url: '',
  no_whatsapp: '',
};

export default function App() {
  const [activeSlug, setActiveSlug] = useState<string>(() => getActiveStoreSlugFromUrl());
  const [currentView, setCurrentView] = useState<AppView>('storefront');
  const [design, setDesign] = useState<StoreDesign>(DEFAULT_DESIGN);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasGasUrl, setHasGasUrl] = useState<boolean>(() => Boolean(getGasApiUrl()));

  // Storefront filters
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sidebarMode, setSidebarMode] = useState<'catalog' | 'about'>('catalog');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // In-memory auth session (never persisted in localStorage/sessionStorage)
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authCredentials, setAuthCredentials] = useState<AuthCredentials | null>(null);

  // GAS configuration modal
  const [isGasModalOpen, setIsGasModalOpen] = useState(false);

  const loadStorefront = useCallback(async (slugToLoad: string) => {
    const gasUrl = getGasApiUrl();
    setHasGasUrl(Boolean(gasUrl));
    if (!gasUrl) {
      setDesign({...DEFAULT_DESIGN, slug_toko: slugToLoad});
      setCategories([]);
      setProducts([]);
      setErrorMessage(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await fetchStorefront(slugToLoad);
      setDesign(data.design || {...DEFAULT_DESIGN, slug_toko: slugToLoad});
      setCategories(data.categories);
      setProducts(data.products);
      setSelectedCategory('ALL');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memuat etalase.';
      if (msg === 'GAS_URL_MISSING') {
        setHasGasUrl(false);
      } else {
        setErrorMessage(msg);
      }
      setCategories([]);
      setProducts([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStorefront(activeSlug);
  }, [activeSlug, loadStorefront]);

  // Listen to browser back/forward for ?toko=...
  useEffect(() => {
    const onPopState = () => {
      setActiveSlug(getActiveStoreSlugFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Sync dynamic white-label CSS variables & document title
  const primaryColor = sanitizeHexColor(design.warna_utama, '#131B2E');
  const accentColor = sanitizeHexColor(design.warna_aksen, '#4AF626');
  const accentContrast = getContrastTextColor(accentColor);

  useEffect(() => {
    if (design.nama_toko) {
      document.title = `${design.nama_toko} — Etalase Digital`;
    }
  }, [design.nama_toko]);

  const handleSwitchSlug = (newSlug: string) => {
    const clean = sanitizeSlug(newSlug) || 'pusat';
    updateUrlStoreSlug(clean);
    setActiveSlug(clean);
    setCurrentView('storefront');
    setSidebarMode('catalog');
  };

  const handleLoginSuccess = (user: AuthUser, credentials: AuthCredentials) => {
    setAuthUser(user);
    setAuthCredentials(credentials);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setAuthUser(null);
    setAuthCredentials(null);
    setCurrentView('storefront');
  };

  const rootStyle = {
    '--primary-color': primaryColor,
    '--accent-color': accentColor,
    '--accent-contrast': accentContrast,
  } as React.CSSProperties;

  return (
    <div
      style={rootStyle}
      className="min-h-screen flex flex-col bg-[#090D16] text-slate-100"
    >
      <TopHeader
        design={design}
        activeSlug={activeSlug}
        currentView={currentView}
        authUser={authUser}
        hasGasUrl={hasGasUrl}
        onToggleMobileMenu={() => setIsMobileSidebarOpen((o) => !o)}
        onNavigate={(view) => {
          if (view === 'dashboard' && !authUser) {
            setCurrentView('login');
          } else {
            setCurrentView(view);
          }
        }}
        onOpenGasModal={() => setIsGasModalOpen(true)}
        onSwitchSlug={handleSwitchSlug}
      />

      <div className="flex-1 flex min-w-0">
        {currentView === 'storefront' && (
          <SidebarNav
            design={design}
            categories={categories}
            products={products}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            sidebarMode={sidebarMode}
            isMobileOpen={isMobileSidebarOpen}
            authUser={authUser}
            onSelectCategory={setSelectedCategory}
            onSearchChange={setSearchQuery}
            onSidebarModeChange={setSidebarMode}
            onCloseMobile={() => setIsMobileSidebarOpen(false)}
            onNavigate={(view) => setCurrentView(view)}
          />
        )}

        <main className="flex-1 min-w-0">
          {currentView === 'storefront' && (
            <StorefrontView
              design={design}
              categories={categories}
              products={products}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              sidebarMode={sidebarMode}
              isLoading={isLoading}
              errorMessage={errorMessage}
              hasGasUrl={hasGasUrl}
              authUser={authUser}
              onSelectCategory={setSelectedCategory}
              onSearchChange={setSearchQuery}
              onNavigate={(view) => setCurrentView(view)}
              onRetryLoad={() => loadStorefront(activeSlug)}
            />
          )}

          {currentView === 'login' && (
            <LoginView
              hasGasUrl={hasGasUrl}
              onLoginSuccess={handleLoginSuccess}
              onBackToStorefront={() => setCurrentView('storefront')}
            />
          )}

          {currentView === 'dashboard' && authUser && authCredentials && (
            <DashboardView
              authUser={authUser}
              authCredentials={authCredentials}
              onLogout={handleLogout}
              onPreviewStorefront={handleSwitchSlug}
              onActiveStoreDesignUpdated={(updated) => {
                if (updated.slug_toko.toLowerCase() === activeSlug.toLowerCase()) {
                  setDesign(updated);
                }
              }}
              onOpenGasModal={() => setIsGasModalOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Minimal Footer */}
      <footer className="border-t border-white/[0.06] bg-[#0B0F19] px-4 lg:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span>
          © {new Date().getFullYear()} {design.nama_toko || 'Etalase Digital'}
        </span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setCurrentView(authUser ? 'dashboard' : 'login')}
            className="hover:text-slate-300 transition-colors"
          >
            {authUser ? 'Dashboard Pengelola' : 'Login'}
          </button>
          {authUser?.role === 'SUPER_ADMIN' && (
            <button
              type="button"
              onClick={() => setIsGasModalOpen(true)}
              className="inline-flex items-center gap-1.5 hover:text-slate-300 transition-colors"
              title="Konfigurasi Server GAS"
            >
              <Settings size={13} />
              <span>Konfigurasi Server GAS</span>
            </button>
          )}
        </div>
      </footer>

      <GasConfigModal
        isOpen={isGasModalOpen}
        activeSlug={activeSlug}
        onClose={() => setIsGasModalOpen(false)}
        onSavedUrl={() => loadStorefront(activeSlug)}
        onSwitchSlug={handleSwitchSlug}
      />
    </div>
  );
}
