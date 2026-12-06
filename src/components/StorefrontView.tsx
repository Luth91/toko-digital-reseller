import React, {useMemo, useState} from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Grid2x2,
  MessageCircle,
  PackageOpen,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react';
import type {AppView, AuthUser, CategoryItem, ProductItem, StoreDesign} from '../types/store';
import {SafeImage} from './SafeImage';
import {ProductDetailModal} from './ProductDetailModal';
import {buildWhatsAppOrderUrl, parseDisplayPriceToNumber, sanitizeHttpUrl} from '../utils/security';

interface StorefrontViewProps {
  design: StoreDesign;
  categories: CategoryItem[];
  products: ProductItem[];
  selectedCategory: string;
  searchQuery: string;
  sidebarMode: 'catalog' | 'about';
  isLoading: boolean;
  errorMessage: string | null;
  hasGasUrl: boolean;
  authUser: AuthUser | null;
  onSelectCategory: (catName: string) => void;
  onSearchChange: (q: string) => void;
  onNavigate: (view: AppView) => void;
  onRetryLoad: () => void;
}

const SPOTLIGHT_FOOTER_COLORS = [
  {bg: 'var(--accent-color)', text: 'var(--accent-contrast)'},
  {bg: '#E11D48', text: '#FFFFFF'},
  {bg: '#7C3AED', text: '#FFFFFF'},
];

export const StorefrontView: React.FC<StorefrontViewProps> = ({
  design,
  categories,
  products,
  selectedCategory,
  searchQuery,
  sidebarMode,
  isLoading,
  errorMessage,
  hasGasUrl,
  authUser,
  onSelectCategory,
  onSearchChange,
  onNavigate,
  onRetryLoad,
}) => {
  const [ownerFilter, setOwnerFilter] = useState<'ALL' | 'SUPER_ADMIN' | 'RESELLER'>('ALL');
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'name_asc'>('default');
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);

  const bgUrl = sanitizeHttpUrl(design.background_url);
  const waCatalogUrl = buildWhatsAppOrderUrl(
    design.no_whatsapp,
    `Halo ${design.nama_toko}, saya ingin konsultasi / memesan produk digital Anda.`,
  );

  // Build up to 3 hero spotlight cards dynamically from categories (or products if no categories)
  const heroSpotlights = useMemo(() => {
    if (categories.length > 0) {
      return categories.slice(0, 3).map((cat) => ({
        id: cat.cat_id,
        title: cat.nama_kategori,
        image: cat.ikon_kategori,
        filterCategory: cat.nama_kategori,
      }));
    }
    return products.slice(0, 3).map((prod) => ({
      id: prod.prod_id,
      title: prod.nama_produk,
      image: prod.gambar_url,
      filterCategory: prod.kategori,
    }));
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((item) => {
      if (selectedCategory !== 'ALL' && item.kategori !== selectedCategory) return false;
      if (ownerFilter !== 'ALL' && item.owner_role !== ownerFilter) return false;
      if (q) {
        const hay = `${item.nama_produk} ${item.kategori} ${item.deskripsi}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort(
        (a, b) => parseDisplayPriceToNumber(a.harga_tampil) - parseDisplayPriceToNumber(b.harga_tampil),
      );
    }
    if (sortBy === 'price_desc') {
      return [...list].sort(
        (a, b) => parseDisplayPriceToNumber(b.harga_tampil) - parseDisplayPriceToNumber(a.harga_tampil),
      );
    }
    if (sortBy === 'name_asc') {
      return [...list].sort((a, b) => a.nama_produk.localeCompare(b.nama_produk));
    }
    return list;
  }, [products, selectedCategory, ownerFilter, searchQuery, sortBy]);

  if (sidebarMode === 'about') {
    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
        <section className="rounded-2xl bg-[#0F1523] border border-white/[0.07] p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
            >
              <Store size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{design.nama_toko}</h1>
              <p className="text-sm text-slate-400">{design.tagline}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl bg-[#131B2E] border border-white/[0.06] p-4">
              <div className="text-xs text-slate-400 mb-1">Slug Toko</div>
              <div className="text-sm font-semibold font-mono-tabular text-white">
                ?toko={design.slug_toko}
              </div>
            </div>
            <div className="rounded-xl bg-[#131B2E] border border-white/[0.06] p-4">
              <div className="text-xs text-slate-400 mb-1">Total Katalog</div>
              <div className="text-sm font-semibold font-mono-tabular text-white">
                {products.length} Produk
              </div>
            </div>
            <div className="rounded-xl bg-[#131B2E] border border-white/[0.06] p-4">
              <div className="text-xs text-slate-400 mb-1">Kategori Tersedia</div>
              <div className="text-sm font-semibold font-mono-tabular text-white">
                {categories.length} Kategori
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {waCatalogUrl && (
              <a
                href={waCatalogUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-transform active:scale-[0.98]"
                style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
              >
                <MessageCircle size={16} />
                <span>Hubungi via WhatsApp</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => onNavigate(authUser ? 'dashboard' : 'login')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#131B2E] border border-white/[0.08] text-slate-200 hover:bg-[#1A243B] transition-colors"
            >
              <span>{authUser ? 'Kelola Toko di Dashboard' : 'Login'}</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-7 space-y-8 max-w-[1440px] mx-auto">
      {/* Error State Banner */}
      {hasGasUrl && errorMessage && (
        <div className="rounded-2xl bg-rose-950/30 border border-rose-500/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-rose-300">Gagal Memuat Data Etalase</h2>
            <p className="text-xs text-rose-200/80">{errorMessage}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRetryLoad}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      )}

      {/* 1. HERO BANNER (Template split-banner with dynamic primary/accent & 3 right spotlight cards) */}
      <section
        className="relative rounded-2xl overflow-hidden border border-white/[0.07]"
        style={{
          background: `linear-gradient(130deg, var(--primary-color) 0%, #0E1525 60%, #090D16 100%)`,
        }}
      >
        {bgUrl && (
          <img
            src={bgUrl}
            alt=""
            referrerPolicy="no-referrer"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
          />
        )}

        <div className="relative z-10 flex flex-col lg:flex-row items-stretch justify-between gap-6 p-5 sm:p-7 lg:p-8">
          {/* Left Hero Copy */}
          <div className="flex-1 flex flex-col justify-between gap-6 min-w-0">
            <div className="space-y-4">
              {/* Unboxed feature highlight row (zero-pill discipline) */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-[var(--accent-color)]" />
                  <span>Resmi &amp; Terverifikasi</span>
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap size={14} className="text-[var(--accent-color)]" />
                  <span>Proses Cepat via WhatsApp</span>
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-[var(--accent-color)]" />
                  <span>Katalog Tersinkron</span>
                </span>
              </div>

              <div className="space-y-2.5">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-[1.15] text-balance max-w-2xl">
                  {design.nama_toko || 'Etalase Produk Digital'}
                </h1>
                <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                  {design.tagline || 'Temukan berbagai produk digital pilihan siap pakai untuk kebutuhan Anda.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {waCatalogUrl ? (
                <a
                  href={waCatalogUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-transform active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--accent-color)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  <MessageCircle size={16} />
                  <span>Order via WhatsApp</span>
                </a>
              ) : (
                <a
                  href="#katalog-produk"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-transform active:scale-[0.98]"
                  style={{
                    backgroundColor: 'var(--accent-color)',
                    color: 'var(--accent-contrast)',
                  }}
                >
                  <span>Jelajahi Katalog</span>
                  <ArrowRight size={16} />
                </a>
              )}

              <button
                type="button"
                onClick={() => onNavigate(authUser ? 'dashboard' : 'login')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#131B2E]/90 border border-white/[0.1] text-slate-200 hover:bg-[#1C2742] hover:text-white whitespace-nowrap transition-colors"
              >
                <span>{authUser ? 'Dashboard Pengelola' : 'Login'}</span>
              </button>
            </div>
          </div>

          {/* Right Hero 3 Spotlight Cards matching reference layout */}
          {heroSpotlights.length > 0 && (
            <div className="grid grid-cols-3 gap-3 lg:w-[440px] xl:w-[480px] shrink-0">
              {heroSpotlights.map((spot, idx) => {
                const footerColor = SPOTLIGHT_FOOTER_COLORS[idx % SPOTLIGHT_FOOTER_COLORS.length];
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => {
                      onSelectCategory(spot.filterCategory);
                      document.getElementById('katalog-produk')?.scrollIntoView({behavior: 'smooth'});
                    }}
                    className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-[#131B2E] border border-white/[0.08] flex flex-col text-left transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)]"
                  >
                    <div className="relative flex-1 w-full overflow-hidden">
                      <SafeImage
                        src={spot.image}
                        alt={spot.title}
                        fallbackLabel={spot.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        iconSize={24}
                      />
                    </div>
                    <div
                      className="px-2.5 py-2 text-[11px] sm:text-xs font-bold truncate w-full shrink-0"
                      style={{backgroundColor: footerColor.bg, color: footerColor.text}}
                    >
                      {spot.title}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 2. FEATURED CATEGORY STRIP (Matching reference horizontal vibrant portrait cards) */}
      {categories.length > 0 && (
        <section aria-labelledby="heading-kategori" className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 id="heading-kategori" className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <Sparkles size={17} className="text-[var(--accent-color)]" />
              <span>Kategori Produk</span>
            </h2>
            {selectedCategory !== 'ALL' && (
              <button
                type="button"
                onClick={() => onSelectCategory('ALL')}
                className="text-xs font-semibold text-[var(--accent-color)] hover:underline whitespace-nowrap"
              >
                Reset Filter ({selectedCategory})
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-7 gap-3">
            {categories.map((cat) => {
              const active = selectedCategory === cat.nama_kategori;
              return (
                <button
                  key={cat.cat_id}
                  type="button"
                  onClick={() => onSelectCategory(active ? 'ALL' : cat.nama_kategori)}
                  className={`group relative aspect-[3/4] rounded-xl overflow-hidden bg-[#131B2E] border transition-all duration-200 hover:-translate-y-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] ${
                    active
                      ? 'border-[var(--accent-color)] ring-2 ring-[var(--accent-color)]/40'
                      : 'border-white/[0.08] hover:border-white/20'
                  }`}
                >
                  <SafeImage
                    src={cat.ikon_kategori}
                    alt={cat.nama_kategori}
                    fallbackLabel={cat.nama_kategori}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    iconSize={26}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 space-y-0.5">
                    <div className="text-xs sm:text-sm font-extrabold text-white leading-tight line-clamp-2">
                      {cat.nama_kategori}
                    </div>
                    {cat.deskripsi_singkat && (
                      <div className="text-[11px] text-slate-300 line-clamp-1">
                        {cat.deskripsi_singkat}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. MAIN PRODUCT CATALOG GRID */}
      <section id="katalog-produk" aria-labelledby="heading-katalog" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="heading-katalog" className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Grid2x2 size={17} className="text-[var(--accent-color)]" />
            <span>Katalog Produk</span>
            <span className="text-xs font-normal font-mono-tabular text-slate-400">
              ({filteredProducts.length})
            </span>
          </h2>
        </div>

        {/* Filter Toolbar matching reference layout: search left, category tabs center, source/sort right */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="relative w-full xl:w-64 shrink-0">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari nama produk..."
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#0F1523] border border-white/[0.08] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0">
            <button
              type="button"
              onClick={() => onSelectCategory('ALL')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === 'ALL'
                  ? 'shadow-sm'
                  : 'bg-[#0F1523] border border-white/[0.07] text-slate-300 hover:text-white hover:bg-[#161F33]'
              }`}
              style={
                selectedCategory === 'ALL'
                  ? {backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}
                  : undefined
              }
            >
              Semua Produk
            </button>

            {categories.map((cat) => {
              const active = selectedCategory === cat.nama_kategori;
              return (
                <button
                  key={cat.cat_id}
                  type="button"
                  onClick={() => onSelectCategory(cat.nama_kategori)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'shadow-sm'
                      : 'bg-[#0F1523] border border-white/[0.07] text-slate-300 hover:text-white hover:bg-[#161F33]'
                  }`}
                  style={
                    active
                      ? {backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}
                      : undefined
                  }
                >
                  {cat.nama_kategori}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value as 'ALL' | 'SUPER_ADMIN' | 'RESELLER')}
              aria-label="Filter sumber produk"
              className="h-10 px-3 rounded-xl bg-[#0F1523] border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-[var(--accent-color)]"
            >
              <option value="ALL">Sumber: Semua</option>
              <option value="SUPER_ADMIN">Katalog Pusat</option>
              <option value="RESELLER">Produk Toko</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc' | 'name_asc')}
              aria-label="Urutkan produk"
              className="h-10 px-3 rounded-xl bg-[#0F1523] border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-[var(--accent-color)]"
            >
              <option value="default">Urutan Default</option>
              <option value="price_asc">Harga Terendah</option>
              <option value="price_desc">Harga Tertinggi</option>
              <option value="name_asc">Nama A - Z</option>
            </select>
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
            {Array.from({length: 12}).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[3/4.2] rounded-xl bg-[#131B2E] border border-white/[0.06] animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          /* Dense Vibrant Product Card Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
            {filteredProducts.map((product) => (
              <button
                key={product.prod_id}
                type="button"
                onClick={() => setActiveProduct(product)}
                className="group rounded-xl overflow-hidden bg-[#131B2E] border border-white/[0.07] hover:border-white/20 flex flex-col text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)]"
              >
                <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#0F1523]">
                  <SafeImage
                    src={product.gambar_url}
                    alt={product.nama_produk}
                    fallbackLabel={product.nama_produk}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    iconSize={30}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#131B2E] to-transparent" />
                </div>

                <div className="p-3.5 pt-1.5 flex-1 flex flex-col justify-between gap-2.5 w-full">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate">
                      <span className="truncate">{product.kategori}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">
                        {product.owner_role === 'SUPER_ADMIN' ? 'Pusat' : 'Toko'}
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-[var(--accent-color)] transition-colors">
                      {product.nama_produk}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.05]">
                    <span
                      className="text-xs sm:text-sm font-extrabold font-mono-tabular truncate"
                      style={{color: 'var(--accent-color)'}}
                    >
                      {product.harga_tampil}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-300 group-hover:text-white shrink-0">
                      Order →
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          /* Honest Empty State */
          <div className="rounded-2xl bg-[#0F1523] border border-white/[0.07] py-14 px-6 text-center space-y-3">
            <PackageOpen size={36} className="mx-auto text-slate-500" />
            <h3 className="text-base font-bold text-white">
              {hasGasUrl ? 'Tidak ada produk ditemukan' : 'Menunggu Koneksi Backend GAS'}
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              {hasGasUrl
                ? 'Coba ubah kata kunci pencarian atau pilih kategori lain untuk melihat produk yang tersedia.'
                : 'Setelah Anda menghubungkan URL /exec Google Apps Script, seluruh kategori dan produk dari Google Sheets akan tampil otomatis di sini.'}
            </p>
            {hasGasUrl && (selectedCategory !== 'ALL' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('ALL');
                  onSearchChange('');
                  setOwnerFilter('ALL');
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#131B2E] border border-white/[0.08] text-slate-200 hover:bg-[#1A243B]"
              >
                Reset Pencarian &amp; Filter
              </button>
            )}
          </div>
        )}
      </section>

      {/* Product Detail & Direct WhatsApp Modal */}
      <ProductDetailModal
        product={activeProduct}
        design={design}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
};
