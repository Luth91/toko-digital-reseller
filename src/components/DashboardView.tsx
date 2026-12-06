import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Edit3,
  ExternalLink,
  FolderKanban,
  Loader2,
  LogOut,
  Package,
  Palette,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type {
  AuthCredentials,
  AuthUser,
  CategoryItem,
  DashboardTab,
  ProductItem,
  ResellerAccount,
  StoreDesign,
} from '../types/store';
import {deleteProduct, fetchDashboardData, saveProduct} from '../services/gasApi';
import {SafeImage} from './SafeImage';
import {DesignEditorPanel} from './DesignEditorPanel';
import {CategoryManagerPanel} from './CategoryManagerPanel';
import {ResellerManagerPanel} from './ResellerManagerPanel';

interface DashboardViewProps {
  authUser: AuthUser;
  authCredentials: AuthCredentials;
  onLogout: () => void;
  onPreviewStorefront: (slug: string) => void;
  onActiveStoreDesignUpdated: (design: StoreDesign) => void;
  onOpenGasModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  authUser,
  authCredentials,
  onLogout,
  onPreviewStorefront,
  onActiveStoreDesignUpdated,
  onOpenGasModal,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('products');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [design, setDesign] = useState<StoreDesign>({
    slug_toko: authUser.slug_toko,
    nama_toko: authUser.nama,
    tagline: '',
    warna_utama: '#131B2E',
    warna_aksen: '#4AF626',
    logo_url: '',
    background_url: '',
    no_whatsapp: '',
  });
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [resellers, setResellers] = useState<ResellerAccount[]>([]);

  // Product modal & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'OWN' | 'CENTER'>('ALL');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [confirmDeleteProd, setConfirmDeleteProd] = useState<ProductItem | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchDashboardData(authCredentials);
      if (data.design) setDesign(data.design);
      setCategories(Array.isArray(data.categories) ? data.categories : []);
      setProducts(Array.isArray(data.products) ? data.products : []);
      if (Array.isArray(data.resellers)) setResellers(data.resellers);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat data dashboard.');
    } finally {
      setIsLoading(false);
    }
  }, [authCredentials]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const canModifyProduct = (p: ProductItem) => {
    if (authUser.role === 'SUPER_ADMIN') return p.owner_role === 'SUPER_ADMIN';
    return p.owner_role === 'RESELLER' && p.owner_slug.toLowerCase() === authUser.slug_toko.toLowerCase();
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (sourceFilter === 'CENTER' && p.owner_role !== 'SUPER_ADMIN') return false;
      if (sourceFilter === 'OWN' && p.owner_role !== authUser.role) return false;
      if (q) {
        const hay = `${p.nama_produk} ${p.kategori} ${p.prod_id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, searchQuery, sourceFilter, authUser.role]);

  const openCreateProduct = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCategory(categories[0]?.nama_kategori || '');
    setProdPrice('');
    setProdImage('');
    setProdDesc('');
    setIsProductModalOpen(true);
  };

  const openEditProduct = (prod: ProductItem) => {
    setEditingProduct(prod);
    setProdName(prod.nama_produk);
    setProdCategory(prod.kategori);
    setProdPrice(prod.harga_tampil);
    setProdImage(prod.gambar_url);
    setProdDesc(prod.deskripsi);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProduct(true);
    setErrorMsg(null);
    try {
      await saveProduct(authCredentials, {
        prod_id: editingProduct?.prod_id,
        nama_produk: prodName.trim(),
        kategori: prodCategory.trim() || 'Umum',
        harga_tampil: prodPrice.trim(),
        gambar_url: prodImage.trim(),
        deskripsi: prodDesc.trim(),
      });
      await loadDashboard();
      setIsProductModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan produk.');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (prod: ProductItem) => {
    setIsSavingProduct(true);
    try {
      await deleteProduct(authCredentials, prod.prod_id);
      setConfirmDeleteProd(null);
      await loadDashboard();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus produk.');
    } finally {
      setIsSavingProduct(false);
    }
  };

  const ownCount = products.filter((p) => canModifyProduct(p)).length;
  const centerCount = products.filter((p) => p.owner_role === 'SUPER_ADMIN').length;

  return (
    <div className="max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Top Workspace Header */}
      <div className="rounded-2xl bg-[#0F1523] border border-white/[0.07] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>{authUser.role === 'SUPER_ADMIN' ? 'Portal Super Admin' : 'Portal Reseller'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular text-[var(--accent-color)]">?toko={authUser.slug_toko}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            Halo, {authUser.nama}
          </h1>
          <p className="text-xs text-slate-400">
            {authUser.role === 'SUPER_ADMIN'
              ? 'Kelola produk pusat (otomatis terdistribusi ke semua reseller), master kategori, dan akun reseller.'
              : 'Kelola produk pribadi toko Anda, lihat katalog pusat otomatis, dan kustomisasi desain web toko.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {authUser.role === 'SUPER_ADMIN' && (
            <button
              type="button"
              onClick={onOpenGasModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#131B2E] border border-white/[0.08] text-slate-200 hover:bg-[#1A243B]"
            >
              <Settings size={14} className="text-[var(--accent-color)]" />
              <span>Konfigurasi Server GAS</span>
            </button>
          )}

          <button
            type="button"
            onClick={loadDashboard}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#131B2E] border border-white/[0.08] text-slate-200 hover:bg-[#1A243B]"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            <span>Sinkronkan</span>
          </button>

          <button
            type="button"
            onClick={() => onPreviewStorefront(authUser.slug_toko)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#131B2E] border border-white/[0.08] text-slate-200 hover:bg-[#1A243B]"
          >
            <ExternalLink size={14} />
            <span>Lihat Etalase</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 border border-rose-500/25 text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut size={14} />
            <span>Keluar</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl bg-[#0F1523] border border-white/[0.07] p-4">
          <div className="text-xs text-slate-400">
            {authUser.role === 'SUPER_ADMIN' ? 'Produk Pusat' : 'Produk Pribadi Anda'}
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-white mt-1">
            {ownCount}
          </div>
        </div>
        <div className="rounded-xl bg-[#0F1523] border border-white/[0.07] p-4">
          <div className="text-xs text-slate-400">
            {authUser.role === 'SUPER_ADMIN' ? 'Total Kategori' : 'Produk Pusat (Otomatis)'}
          </div>
          <div className="text-2xl font-extrabold font-mono-tabular text-[var(--accent-color)] mt-1">
            {authUser.role === 'SUPER_ADMIN' ? categories.length : centerCount}
          </div>
        </div>
        <div className="rounded-xl bg-[#0F1523] border border-white/[0.07] p-4">
          <div className="text-xs text-slate-400">Total Katalog Etalase</div>
          <div className="text-2xl font-extrabold font-mono-tabular text-white mt-1">
            {products.length}
          </div>
        </div>
        <div className="rounded-xl bg-[#0F1523] border border-white/[0.07] p-4">
          <div className="text-xs text-slate-400">
            {authUser.role === 'SUPER_ADMIN' ? 'Reseller Terdaftar' : 'Slug Etalase'}
          </div>
          <div className="text-lg sm:text-xl font-extrabold font-mono-tabular text-white mt-1 truncate">
            {authUser.role === 'SUPER_ADMIN' ? resellers.length : authUser.slug_toko}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-white/[0.07]">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
            activeTab === 'products'
              ? 'text-[var(--accent-contrast)]'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
          }`}
          style={
            activeTab === 'products'
              ? {backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}
              : undefined
          }
        >
          <Package size={15} />
          <span>{authUser.role === 'SUPER_ADMIN' ? 'Produk Pusat' : 'Katalog Produk'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('design')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
            activeTab === 'design'
              ? 'text-[var(--accent-contrast)]'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
          }`}
          style={
            activeTab === 'design'
              ? {backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}
              : undefined
          }
        >
          <Palette size={15} />
          <span>Editor Desain Web</span>
        </button>

        {authUser.role === 'SUPER_ADMIN' && (
          <>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                activeTab === 'categories'
                  ? 'text-[var(--accent-contrast)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
              }`}
              style={
                activeTab === 'categories'
                  ? {backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}
                  : undefined
              }
            >
              <FolderKanban size={15} />
              <span>Master Kategori</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('resellers')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors ${
                activeTab === 'resellers'
                  ? 'text-[var(--accent-contrast)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
              }`}
              style={
                activeTab === 'resellers'
                  ? {backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}
                  : undefined
              }
            >
              <Users size={15} />
              <span>Akun Reseller</span>
            </button>
          </>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* TAB 1: PRODUCTS MANAGEMENT */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
              <div className="relative w-full sm:w-72">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama produk atau ID..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#0F1523] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              {authUser.role === 'RESELLER' && (
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value as 'ALL' | 'OWN' | 'CENTER')}
                  className="h-10 px-3 rounded-xl bg-[#0F1523] border border-white/[0.08] text-xs text-slate-200 focus:outline-none focus:border-[var(--accent-color)]"
                >
                  <option value="ALL">Semua Produk ({products.length})</option>
                  <option value="OWN">Produk Pribadi Saya ({ownCount})</option>
                  <option value="CENTER">Produk Pusat Otomatis ({centerCount})</option>
                </select>
              )}
            </div>

            <button
              type="button"
              onClick={openCreateProduct}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0"
              style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
            >
              <Plus size={15} />
              <span>
                {authUser.role === 'SUPER_ADMIN' ? 'Tambah Produk Pusat' : 'Tambah Produk Saya'}
              </span>
            </button>
          </div>

          <div className="rounded-2xl bg-[#0F1523] border border-white/[0.07] overflow-hidden">
            {isLoading ? (
              <div className="p-10 text-center text-xs text-slate-400">Memuat data katalog...</div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-white">Belum ada produk</p>
                <p className="text-xs text-slate-400">
                  Klik tombol tambah produk untuk mulai mengisi etalase.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-[11px] font-semibold text-slate-400">
                      <th className="py-3 px-4">Produk</th>
                      <th className="py-3 px-4">Kategori</th>
                      <th className="py-3 px-4">Sumber</th>
                      <th className="py-3 px-4">Harga Tampil</th>
                      <th className="py-3 px-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] text-xs">
                    {filteredProducts.map((prod) => {
                      const editable = canModifyProduct(prod);
                      return (
                        <tr key={prod.prod_id} className="hover:bg-white/[0.02]">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <SafeImage
                                src={prod.gambar_url}
                                alt={prod.nama_produk}
                                className="w-10 h-10 rounded-lg object-cover border border-white/10 shrink-0"
                                iconSize={16}
                              />
                              <div className="min-w-0">
                                <div className="font-semibold text-white truncate max-w-[260px]">
                                  {prod.nama_produk}
                                </div>
                                <div className="text-[11px] font-mono-tabular text-slate-500">
                                  {prod.prod_id}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-300 whitespace-nowrap">
                            {prod.kategori}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`text-xs font-medium ${
                                prod.owner_role === 'SUPER_ADMIN'
                                  ? 'text-sky-300'
                                  : 'text-[var(--accent-color)]'
                              }`}
                            >
                              {prod.owner_role === 'SUPER_ADMIN' ? 'Pusat (Distribusi)' : 'Produk Toko'}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono-tabular font-semibold text-white whitespace-nowrap">
                            {prod.harga_tampil}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {editable ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditProduct(prod)}
                                  className="p-2 rounded-lg bg-[#131B2E] border border-white/[0.08] text-slate-300 hover:text-white"
                                  title="Edit produk"
                                >
                                  <Edit3 size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteProd(prod)}
                                  className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20"
                                  title="Hapus produk"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-slate-500">Otomatis dari Pusat</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DESIGN EDITOR */}
      {activeTab === 'design' && (
        <DesignEditorPanel
          auth={authCredentials}
          initialDesign={design}
          onDesignSaved={(updated) => {
            setDesign(updated);
            onActiveStoreDesignUpdated(updated);
          }}
          onPreviewStorefront={onPreviewStorefront}
        />
      )}

      {/* TAB 3: MASTER CATEGORIES (SUPER_ADMIN ONLY) */}
      {activeTab === 'categories' && authUser.role === 'SUPER_ADMIN' && (
        <CategoryManagerPanel
          auth={authCredentials}
          categories={categories}
          onRefresh={loadDashboard}
        />
      )}

      {/* TAB 4: RESELLER ACCOUNTS (SUPER_ADMIN ONLY) */}
      {activeTab === 'resellers' && authUser.role === 'SUPER_ADMIN' && (
        <ResellerManagerPanel
          auth={authCredentials}
          resellers={resellers}
          onRefresh={loadDashboard}
          onPreviewStorefront={onPreviewStorefront}
        />
      )}

      {/* Add / Edit Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#0F1523] border border-white/[0.09] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">Nama Produk</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Contoh: Template Media Pembelajaran Interaktif"
                  className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">Kategori</label>
                  {categories.length > 0 ? (
                    <select
                      required
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[var(--accent-color)]"
                    >
                      <option value="">Pilih Kategori</option>
                      {categories.map((c) => (
                        <option key={c.cat_id} value={c.nama_kategori}>
                          {c.nama_kategori}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      required
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      placeholder="Nama kategori"
                      className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[var(--accent-color)]"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">Harga Tampil</label>
                  <input
                    type="text"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="Rp 75.000"
                    className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs font-mono-tabular text-white focus:outline-none focus:border-[var(--accent-color)]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  URL Gambar Produk (https://...)
                </label>
                <input
                  type="url"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">Deskripsi Produk</label>
                <textarea
                  rows={3}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Jelaskan detail produk, format file, atau cara akses..."
                  className="w-full p-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#131B2E] text-slate-300 hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingProduct}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-60"
                  style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
                >
                  {isSavingProduct && <Loader2 size={14} className="animate-spin" />}
                  <span>Simpan Produk</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Product Modal */}
      {confirmDeleteProd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-[#0F1523] border border-white/[0.09] p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Hapus Produk?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Produk <strong>{confirmDeleteProd.nama_produk}</strong> akan dihapus permanen dari katalog.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteProd(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#131B2E] text-slate-300"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSavingProduct}
                onClick={() => handleDeleteProduct(confirmDeleteProd)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-500 disabled:opacity-60"
              >
                {isSavingProduct ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
