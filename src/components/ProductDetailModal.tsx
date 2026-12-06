import React, {useState} from 'react';
import {MessageCircle, Minus, Plus, X, AlertCircle} from 'lucide-react';
import type {ProductItem, StoreDesign} from '../types/store';
import {SafeImage} from './SafeImage';
import {buildWhatsAppOrderUrl} from '../utils/security';

interface ProductDetailModalProps {
  product: ProductItem | null;
  design: StoreDesign;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  design,
  onClose,
}) => {
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState('');

  if (!product) return null;

  const orderMessage = [
    `Halo ${design.nama_toko}, saya ingin memesan:`,
    `• Produk: ${product.nama_produk} (${product.prod_id})`,
    `• Kategori: ${product.kategori}`,
    `• Harga: ${product.harga_tampil}`,
    `• Jumlah: ${qty}`,
    note.trim() ? `• Catatan: ${note.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const waUrl = buildWhatsAppOrderUrl(design.no_whatsapp, orderMessage);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#0F1523] border border-white/[0.09] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 w-9 h-9 rounded-lg bg-black/60 text-slate-200 hover:text-white hover:bg-black/80 flex items-center justify-center transition-colors"
          aria-label="Tutup detail produk"
        >
          <X size={18} />
        </button>

        {/* Left: Product Artwork */}
        <div className="relative aspect-[4/4] md:aspect-auto md:min-h-[380px] bg-[#131B2E]">
          <SafeImage
            src={product.gambar_url}
            alt={product.nama_produk}
            fallbackLabel={product.nama_produk}
            className="w-full h-full object-cover"
            iconSize={40}
          />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0F1523] to-transparent md:hidden" />
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>{product.kategori}</span>
              <span aria-hidden="true">·</span>
              <span>{product.owner_role === 'SUPER_ADMIN' ? 'Katalog Pusat' : 'Produk Toko'}</span>
            </div>

            <h2
              id="product-modal-title"
              className="text-xl font-bold text-white leading-snug text-balance"
            >
              {product.nama_produk}
            </h2>

            <div
              className="text-2xl font-extrabold font-mono-tabular"
              style={{color: 'var(--accent-color)'}}
            >
              {product.harga_tampil}
            </div>

            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {product.deskripsi || 'Produk digital resmi siap diproses langsung oleh admin toko.'}
            </p>
          </div>

          <div className="space-y-4 pt-3 border-t border-white/[0.07]">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-slate-300">Jumlah Order</span>
              <div className="inline-flex items-center rounded-lg bg-[#131B2E] border border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
                  aria-label="Kurangi jumlah"
                >
                  <Minus size={14} />
                </button>
                <span className="w-10 text-center text-sm font-semibold font-mono-tabular text-white">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="w-9 h-9 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
                  aria-label="Tambah jumlah"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="buyer-note" className="block text-xs font-medium text-slate-400 mb-1.5">
                Catatan untuk penjual (opsional)
              </label>
              <input
                id="buyer-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Email pengiriman atau varian..."
                className="w-full h-10 px-3 rounded-lg bg-[#131B2E] border border-white/[0.08] text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
              />
            </div>

            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--accent-color)',
                  color: 'var(--accent-contrast)',
                }}
              >
                <MessageCircle size={17} />
                <span>Order via WhatsApp</span>
              </a>
            ) : (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-400" />
                <span>
                  Nomor WhatsApp pemilik toko belum diatur. Silakan atur di Editor Desain Web.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
