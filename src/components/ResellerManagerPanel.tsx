import React, {useState} from 'react';
import {
  Edit3,
  ExternalLink,
  Loader2,
  Power,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type {AuthCredentials, ResellerAccount} from '../types/store';
import {deleteReseller, saveReseller, toggleResellerStatus} from '../services/gasApi';
import {sanitizeSlug} from '../utils/security';

interface ResellerManagerPanelProps {
  auth: AuthCredentials;
  resellers: ResellerAccount[];
  onRefresh: () => Promise<void>;
  onPreviewStorefront: (slug: string) => void;
}

export const ResellerManagerPanel: React.FC<ResellerManagerPanelProps> = ({
  auth,
  resellers,
  onRefresh,
  onPreviewStorefront,
}) => {
  const [editing, setEditing] = useState<ResellerAccount | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [slugToko, setSlugToko] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ResellerAccount | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setNama('');
    setEmail('');
    setPin('');
    setSlugToko('');
    setIsActive(true);
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const openEdit = (acc: ResellerAccount) => {
    setEditing(acc);
    setNama(acc.nama);
    setEmail(acc.email);
    setPin(acc.pin);
    setSlugToko(acc.slug_toko);
    setIsActive(acc.is_active);
    setErrorMsg(null);
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    try {
      const cleanSlug = sanitizeSlug(slugToko);
      if (!cleanSlug || cleanSlug === 'pusat') {
        throw new Error('Slug toko tidak valid atau tidak boleh menggunakan "pusat".');
      }
      await saveReseller(auth, {
        user_id: editing?.user_id,
        nama: nama.trim(),
        email: email.trim(),
        pin: pin.trim(),
        slug_toko: cleanSlug,
        is_active: isActive,
      });
      await onRefresh();
      setIsModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan akun reseller.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (acc: ResellerAccount) => {
    setTogglingId(acc.user_id);
    setErrorMsg(null);
    try {
      await toggleResellerStatus(auth, acc.user_id, !acc.is_active);
      await onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengubah status reseller.');
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (acc: ResellerAccount) => {
    setIsSaving(true);
    try {
      await deleteReseller(auth, acc.user_id);
      setConfirmDelete(null);
      await onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus akun reseller.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">Manajemen Akun Reseller</h2>
          <p className="text-xs text-slate-400">
            Daftarkan mitra reseller baru, atur slug URL toko, dan aktif/nonaktifkan akses toko mereka.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0"
          style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
        >
          <UserPlus size={15} />
          <span>Daftarkan Reseller</span>
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      <div className="rounded-2xl bg-[#0F1523] border border-white/[0.07] overflow-hidden">
        {resellers.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-white">Belum ada reseller terdaftar</p>
            <p className="text-xs text-slate-400">
              Klik &ldquo;Daftarkan Reseller&rdquo; untuk membuat akun dan etalase white-label baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11px] font-semibold text-slate-400">
                  <th className="py-3 px-4">Nama Reseller</th>
                  <th className="py-3 px-4">Email &amp; PIN</th>
                  <th className="py-3 px-4">Slug Toko</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {resellers.map((acc) => (
                  <tr key={acc.user_id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{acc.nama}</div>
                      <div className="text-[11px] font-mono-tabular text-slate-500">
                        {acc.user_id}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-200">{acc.email}</div>
                      <div className="text-[11px] font-mono-tabular text-slate-400">
                        PIN: {acc.pin}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onPreviewStorefront(acc.slug_toko)}
                        className="inline-flex items-center gap-1.5 font-mono-tabular text-[var(--accent-color)] hover:underline"
                      >
                        <span>?toko={acc.slug_toko}</span>
                        <ExternalLink size={12} />
                      </button>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          acc.is_active ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {acc.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={togglingId === acc.user_id}
                          onClick={() => handleToggle(acc)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                            acc.is_active
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
                              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                          }`}
                          title={acc.is_active ? 'Nonaktifkan reseller' : 'Aktifkan reseller'}
                        >
                          {togglingId === acc.user_id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Power size={12} />
                          )}
                          <span>{acc.is_active ? 'Nonaktifkan' : 'Aktifkan'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEdit(acc)}
                          className="p-2 rounded-lg bg-[#131B2E] border border-white/[0.08] text-slate-300 hover:text-white"
                          title="Edit akun"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(acc)}
                          className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20"
                          title="Hapus akun"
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

      {/* Add / Edit Reseller Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0F1523] border border-white/[0.09] p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {editing ? 'Edit Akun Reseller' : 'Daftarkan Reseller Baru'}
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
                <label className="block text-xs font-semibold text-slate-300">Nama Lengkap / Mitra</label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Toko Berkah"
                  className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[var(--accent-color)]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">Slug URL Toko</label>
                <input
                  type="text"
                  required
                  value={slugToko}
                  onChange={(e) => setSlugToko(e.target.value)}
                  placeholder="toko-berkah"
                  className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs font-mono-tabular text-white focus:outline-none focus:border-[var(--accent-color)]"
                />
                <p className="text-[11px] text-slate-400 font-mono-tabular">
                  Preview URL: ?toko={sanitizeSlug(slugToko) || 'slug-toko'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">Email Login</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="reseller@email.com"
                    className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[var(--accent-color)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-300">Password / PIN</label>
                  <input
                    type="text"
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="123456"
                    className="w-full h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs font-mono-tabular text-white focus:outline-none focus:border-[var(--accent-color)]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 rounded accent-[var(--accent-color)]"
                />
                <span>Akun Aktif (etalase publik dan login diizinkan)</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#131B2E] text-slate-300"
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
                  <span>Simpan Reseller</span>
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
            <h3 className="text-base font-bold text-white">Hapus Akun Reseller?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Akun <strong>{confirmDelete.nama}</strong> ({confirmDelete.email}) akan dihapus permanen.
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
