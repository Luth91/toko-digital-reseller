import React, {useState} from 'react';
import {
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  Layers,
  LogIn,
  MessageCircle,
  Search,
  Store,
  X,
} from 'lucide-react';
import type {AppView, AuthUser, CategoryItem, ProductItem, StoreDesign} from '../types/store';
import {buildWhatsAppOrderUrl} from '../utils/security';

interface SidebarNavProps {
  design: StoreDesign;
  categories: CategoryItem[];
  products: ProductItem[];
  selectedCategory: string;
  searchQuery: string;
  sidebarMode: 'catalog' | 'about';
  isMobileOpen: boolean;
  authUser: AuthUser | null;
  onSelectCategory: (catName: string) => void;
  onSearchChange: (q: string) => void;
  onSidebarModeChange: (mode: 'catalog' | 'about') => void;
  onCloseMobile: () => void;
  onNavigate: (view: AppView) => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  design,
  categories,
  products,
  selectedCategory,
  searchQuery,
  sidebarMode,
  isMobileOpen,
  authUser,
  onSelectCategory,
  onSearchChange,
  onSidebarModeChange,
  onCloseMobile,
  onNavigate,
}) => {
  const [categoriesOpen, setCategoriesOpen] = useState(true);
  const waDirectUrl = buildWhatsAppOrderUrl(
    design.no_whatsapp,
    `Halo admin ${design.nama_toko}, saya ingin bertanya mengenai produk di etalase.`,
  );

  const countByCategory = (catName: string) =>
    products.filter((p) => p.kategori.toLowerCase() === catName.toLowerCase()).length;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0C111D] border-r border-white/[0.07] w-64 shrink-0 select-none">
      {/* Top Mode Switcher matching template's top-left segmented buttons */}
      <div className="p-3.5 border-b border-white/[0.06] flex items-center justify-between gap-2">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#131B2E] border border-white/[0.06] flex-1">
          <button
            type="button"
            onClick={() => onSidebarModeChange('catalog')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors ${
              sidebarMode === 'catalog'
                ? 'shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
            style={
              sidebarMode === 'catalog'
                ? {backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}
                : undefined
            }
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => onSidebarModeChange('about')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-bold whitespace-nowrap transition-colors ${
              sidebarMode === 'about'
                ? 'shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
            style={
              sidebarMode === 'about'
                ? {backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}
                : undefined
            }
          >
            Info Toko
          </button>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#131B2E]"
          aria-label="Tutup sidebar"
        >
          <X size={18} />
        </button>
      </div>

      {/* Search Box */}
      <div className="p-3.5">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari produk..."
            className="w-full h-9 pl-9 pr-3 rounded-lg bg-[#131B2E] border border-white/[0.07] text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)] transition-colors"
          />
        </div>
      </div>

      {/* Scrollable Menu */}
      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-4">
        <div>
          <button
            type="button"
            onClick={() => setCategoriesOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-2.5 py-2 text-xs font-semibold text-slate-300 hover:text-white rounded-lg hover:bg-white/[0.03] transition-colors"
          >
            <span className="flex items-center gap-2">
              <Layers size={14} className="text-[var(--accent-color)]" />
              <span>Kategori Produk</span>
            </span>
            {categoriesOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>

          {categoriesOpen && (
            <div className="mt-1 space-y-1">
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('ALL');
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  selectedCategory === 'ALL'
                    ? 'bg-[#172136] text-white border border-white/[0.08]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <LayoutGrid size={14} className="shrink-0 opacity-80" />
                  <span className="truncate">Semua Produk</span>
                </span>
                <span className="font-mono-tabular text-[11px] text-slate-400">
                  {products.length}
                </span>
              </button>

              {categories.map((cat) => {
                const isActive = selectedCategory === cat.nama_kategori;
                const count = countByCategory(cat.nama_kategori);
                return (
                  <button
                    key={cat.cat_id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat.nama_kategori);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-[#172136] text-white border border-white/[0.08]'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                    }`}
                  >
                    <span className="truncate text-left">{cat.nama_kategori}</span>
                    <span className="font-mono-tabular text-[11px] text-slate-400 ml-2">
                      {count}
                    </span>
                  </button>
                );
              })}

              {categories.length === 0 && (
                <p className="px-3 py-2 text-[11px] text-slate-500">
                  Belum ada kategori dimuat.
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Utility Links */}
      <div className="p-3 border-t border-white/[0.06] space-y-1.5">
        {waDirectUrl && (
          <a
            href={waDirectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-[#131B2E] transition-colors"
          >
            <MessageCircle size={15} className="text-[var(--accent-color)] shrink-0" />
            <span className="truncate">Hubungi Admin WA</span>
          </a>
        )}

        <button
          type="button"
          onClick={() => {
            onNavigate(authUser ? 'dashboard' : 'login');
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-[#131B2E] transition-colors"
        >
          {authUser ? <Store size={15} className="shrink-0" /> : <LogIn size={15} className="shrink-0" />}
          <span className="truncate">
            {authUser ? 'Buka Dashboard' : 'Login'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:flex h-[calc(100vh-4rem)] sticky top-16">
        {sidebarContent}
      </aside>

      {/* Mobile drawer overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
