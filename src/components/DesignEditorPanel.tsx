import React, {useEffect, useState} from 'react';
import {Check, ExternalLink, Loader2, Palette, Save} from 'lucide-react';
import type {AuthCredentials, StoreDesign} from '../types/store';
import {saveStoreDesign} from '../services/gasApi';
import {getContrastTextColor, sanitizeHexColor, sanitizeHttpUrl} from '../utils/security';
import {SafeImage} from './SafeImage';

interface DesignEditorPanelProps {
  auth: AuthCredentials;
  initialDesign: StoreDesign;
  onDesignSaved: (updated: StoreDesign) => void;
  onPreviewStorefront: (slug: string) => void;
}

export const DesignEditorPanel: React.FC<DesignEditorPanelProps> = ({
  auth,
  initialDesign,
  onDesignSaved,
  onPreviewStorefront,
}) => {
  const [form, setForm] = useState<StoreDesign>(initialDesign);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{type: 'ok' | 'err'; text: string} | null>(null);

  useEffect(() => {
    setForm(initialDesign);
  }, [initialDesign]);

  const previewPrimary = sanitizeHexColor(form.warna_utama, '#131B2E');
  const previewAccent = sanitizeHexColor(form.warna_aksen, '#4AF626');
  const previewContrast = getContrastTextColor(previewAccent);
  const previewBg = sanitizeHttpUrl(form.background_url);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const payload: StoreDesign = {
        ...form,
        warna_utama: previewPrimary,
        warna_aksen: previewAccent,
      };
      await saveStoreDesign(auth, payload);
      onDesignSaved(payload);
      setStatusMessage({type: 'ok', text: 'Desain etalase berhasil disimpan ke Google Sheets.'});
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Gagal menyimpan perubahan desain.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Form Column */}
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-7 rounded-2xl bg-[#0F1523] border border-white/[0.07] p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-2.5">
            <Palette size={18} className="text-[var(--accent-color)]" />
            <div>
              <h2 className="text-base font-bold text-white">Editor Desain White-Label</h2>
              <p className="text-xs text-slate-400">
                Ubah identitas toko, skema warna dinamis, dan nomor WhatsApp order.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono-tabular text-slate-400">?toko={form.slug_toko}</span>
        </div>

        {statusMessage && (
          <div
            className={`rounded-xl p-3 text-xs flex items-center gap-2 border ${
              statusMessage.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {statusMessage.type === 'ok' && <Check size={15} />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="design-nama" className="block text-xs font-semibold text-slate-300">
              Nama Toko
            </label>
            <input
              id="design-nama"
              type="text"
              required
              value={form.nama_toko}
              onChange={(e) => setForm({...form, nama_toko: e.target.value})}
              placeholder="Contoh: Berkah Digital Store"
              className="w-full h-10 px-3.5 rounded-xl bg-[#131B2E] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[var(--accent-color)]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="design-wa" className="block text-xs font-semibold text-slate-300">
              Nomor WhatsApp Order
            </label>
            <input
              id="design-wa"
              type="text"
              required
              value={form.no_whatsapp}
              onChange={(e) => setForm({...form, no_whatsapp: e.target.value})}
              placeholder="6281234567890"
              className="w-full h-10 px-3.5 rounded-xl bg-[#131B2E] border border-white/[0.08] text-sm font-mono-tabular text-white focus:outline-none focus:border-[var(--accent-color)]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="design-tagline" className="block text-xs font-semibold text-slate-300">
            Tagline Toko
          </label>
          <input
            id="design-tagline"
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({...form, tagline: e.target.value})}
            placeholder="Solusi Produk Digital Praktis & Terpercaya"
            className="w-full h-10 px-3.5 rounded-xl bg-[#131B2E] border border-white/[0.08] text-sm text-white focus:outline-none focus:border-[var(--accent-color)]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="design-primary" className="block text-xs font-semibold text-slate-300">
              Warna Utama (Hero Backdrop)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={previewPrimary}
                onChange={(e) => setForm({...form, warna_utama: e.target.value})}
                aria-label="Pilih warna utama"
                className="w-10 h-10 rounded-lg bg-[#131B2E] border border-white/[0.1] p-1 cursor-pointer shrink-0"
              />
              <input
                id="design-primary"
                type="text"
                value={form.warna_utama}
                onChange={(e) => setForm({...form, warna_utama: e.target.value})}
                className="flex-1 h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs font-mono-tabular text-white focus:outline-none focus:border-[var(--accent-color)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="design-accent" className="block text-xs font-semibold text-slate-300">
              Warna Aksen (Tombol &amp; Highlight)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={previewAccent}
                onChange={(e) => setForm({...form, warna_aksen: e.target.value})}
                aria-label="Pilih warna aksen"
                className="w-10 h-10 rounded-lg bg-[#131B2E] border border-white/[0.1] p-1 cursor-pointer shrink-0"
              />
              <input
                id="design-accent"
                type="text"
                value={form.warna_aksen}
                onChange={(e) => setForm({...form, warna_aksen: e.target.value})}
                className="flex-1 h-10 px-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs font-mono-tabular text-white focus:outline-none focus:border-[var(--accent-color)]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="design-logo" className="block text-xs font-semibold text-slate-300">
              URL Logo Toko (https://...)
            </label>
            <input
              id="design-logo"
              type="url"
              value={form.logo_url}
              onChange={(e) => setForm({...form, logo_url: e.target.value})}
              placeholder="https://..."
              className="w-full h-10 px-3.5 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[var(--accent-color)]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="design-bg" className="block text-xs font-semibold text-slate-300">
              URL Gambar Background Hero (https://...)
            </label>
            <input
              id="design-bg"
              type="url"
              value={form.background_url}
              onChange={(e) => setForm({...form, background_url: e.target.value})}
              placeholder="https://..."
              className="w-full h-10 px-3.5 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-[var(--accent-color)]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-transform active:scale-[0.98] disabled:opacity-60"
            style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
          >
            {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Desain Toko'}</span>
          </button>

          <button
            type="button"
            onClick={() => onPreviewStorefront(form.slug_toko)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#131B2E] border border-white/[0.08] text-slate-200 hover:bg-[#1A243B]"
          >
            <ExternalLink size={14} />
            <span>Lihat Etalase (?toko={form.slug_toko})</span>
          </button>
        </div>
      </form>

      {/* Live Preview Column */}
      <div className="xl:col-span-5 rounded-2xl bg-[#0F1523] border border-white/[0.07] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Pratinjau Langsung</h3>
          <span className="text-[11px] font-mono-tabular text-slate-400">Live CSS Override</span>
        </div>

        <div
          className="relative rounded-xl overflow-hidden border border-white/[0.08] p-5 space-y-4"
          style={{
            background: `linear-gradient(130deg, ${previewPrimary} 0%, #0E1525 65%, #090D16 100%)`,
          }}
        >
          {previewBg && (
            <img
              src={previewBg}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
            />
          )}

          <div className="relative z-10 flex items-center gap-2.5">
            <SafeImage
              src={form.logo_url}
              alt={form.nama_toko || 'Logo'}
              className="w-9 h-9 rounded-lg object-cover border border-white/15"
              iconSize={16}
            />
            <div className="min-w-0">
              <div className="text-sm font-extrabold text-white truncate">
                {form.nama_toko || 'Nama Toko Anda'}
              </div>
              <div className="text-[11px] text-slate-300 truncate font-mono-tabular">
                ?toko={form.slug_toko}
              </div>
            </div>
          </div>

          <div className="relative z-10 space-y-1.5">
            <div className="text-lg font-extrabold text-white leading-snug">
              {form.nama_toko || 'Nama Toko Anda'}
            </div>
            <p className="text-xs text-slate-300 line-clamp-2">
              {form.tagline || 'Tagline toko akan tampil di sini.'}
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-2">
            <span
              className="px-4 py-2 rounded-lg text-xs font-bold inline-block"
              style={{backgroundColor: previewAccent, color: previewContrast}}
            >
              Order via WhatsApp
            </span>
            <span className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#131B2E]/90 border border-white/10 text-slate-200">
              Katalog
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
