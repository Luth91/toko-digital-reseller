import React, {useState} from 'react';
import {Edit3, FolderPlus, Loader2, Trash2, X} from 'lucide-react';
import type {AuthCredentials, CategoryItem} from '../types/store';
import {deleteCategory, saveCategory} from '../services/gasApi';
import {SafeImage} from './SafeImage';

interface CategoryManagerPanelProps {
  auth: AuthCredentials;
  categories: CategoryItem[];
  onRefresh: () => Promise<void>;
}

export const CategoryManagerPanel: React.FC<CategoryManagerPanelProps> = ({
  auth,
  categories,
  onRefresh,
}) => {
  const [editing, setEditing] = useState<CategoryItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nama, setNama] = useState('');
  const [ikonUrl, setIkonUrl] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<CategoryItem | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setNama('');
    setIkonUrl('');
    setDeskripsi('');
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEdit = (cat: CategoryItem) => {
    setEditing(cat);
    setNama(cat.nama_kategori);
    setIkonUrl(cat.ikon_kategori);
    setDeskripsi(cat.deskripsi_singkat);
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    try {
      await saveCategory(auth, {
        cat_id: editing?.cat_id,
        nama_kategori: nama.trim(),
        ikon_kategori: ikonUrl.trim(),
        deskripsi_singkat: deskripsi.trim(),
      });
      await onRefresh();
      setIsModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan kategori.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (cat: CategoryItem) => {
    setIsSaving(true);
    try {
      await deleteCategory(auth, cat.cat_id);
      setConfirmDelete(null);
      await onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus kategori.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">Master Kategori Produk</h2>
          <p className="text-xs text-slate-400">
            Kategori ini digunakan bersama oleh produk pusat dan seluruh etalase reseller.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0"
          style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
        >
          <FolderPlus size={15} />
          <span>Tambah Kategori</span>
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      <div className="rounded-2xl bg-[#0F1523] border border-white/[0.07] overflow-hidden">
        {categories.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-white">Belum ada master kategori</p>
            <p className="text-xs text-slate-400">
              Tambahkan kategori pertama agar produk dapat dikelompokkan di etalase.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11px] font-semibold text-slate-400">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Deskripsi Singkat</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {categories.map((cat) => (
                  <tr key={cat.cat_id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono-tabular text-slate-400 whitespace-nowrap">
                      {cat.cat_id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={cat.ikon_kategori}
                          alt={cat.nama_kategori}
                          className="w-9 h-9 rounded-lg object-cover border border-white/10 shrink-0"
                          iconSize={15}
                        />
                        <span className="font-semibold text-white">{cat.nama_kategori}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-300 max-w-md truncate">
                      {cat.deskripsi_singkat || '—'}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(cat)}
                          className="p-2 rounded-lg bg-[#131B2E] border border-white/[0.08] text-slate-300 hover:text-white"
                          title="Edit kategori"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(cat)}
                          className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20"
                          title="Hapus kategori"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Category Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0F1523] border border-white/[0.09] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editing ? 'Edit Kategori' : 'Tambah Kategori Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">Nama Kategori</label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Media Interaktif"
                  className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  URL Gambar / Ikon Kategori
                </label>
                <input
                  type="url"
                  value={ikonUrl}
                  onChange={(e) => setIkonUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Keterangan singkat kategori"
                  className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#131B2E] text-slate-300 hover:text-white"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-60"
                  style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
                >
                  {isSaving && <Loader2 size={14} className="animate-spin" />}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl bg-[#0F1523] border border-white/[0.09] p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Hapus Kategori?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Kategori <strong>{confirmDelete.nama_kategori}</strong> akan dihapus dari master kategori Google Sheets.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#131B2E] text-slate-300"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => handleDelete(confirmDelete)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-500 disabled:opacity-60"
              >
                {isSaving ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
