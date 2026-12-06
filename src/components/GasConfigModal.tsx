import React, {useState} from 'react';
import {Check, Code2, Copy, Globe, Link2, Trash2, X} from 'lucide-react';
import {GAS_CODE_GS_TEMPLATE} from '../utils/gasCodeTemplate';
import {clearCustomGasApiUrl, getGasApiUrl, saveCustomGasApiUrl} from '../services/gasApi';
import {sanitizeSlug} from '../utils/security';

interface GasConfigModalProps {
  isOpen: boolean;
  activeSlug: string;
  onClose: () => void;
  onSavedUrl: () => void;
  onSwitchSlug: (slug: string) => void;
}

export const GasConfigModal: React.FC<GasConfigModalProps> = ({
  isOpen,
  activeSlug,
  onClose,
  onSavedUrl,
  onSwitchSlug,
}) => {
  const envLocked = Boolean(import.meta.env.VITE_GAS_URL);
  const [urlInput, setUrlInput] = useState(() => getGasApiUrl());
  const [slugInput, setSlugInput] = useState(activeSlug);
  const [activeTab, setActiveTab] = useState<'config' | 'script'>('config');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      if (!envLocked) {
        saveCustomGasApiUrl(urlInput);
      }
      const cleanSlug = sanitizeSlug(slugInput) || 'pusat';
      if (cleanSlug !== activeSlug) {
        onSwitchSlug(cleanSlug);
      }
      onSavedUrl();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan konfigurasi.');
    }
  };

  const handleClear = () => {
    clearCustomGasApiUrl();
    setUrlInput('');
    onSavedUrl();
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(GAS_CODE_GS_TEMPLATE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg('Gagal menyalin otomatis. Silakan blok dan salin manual dari kotak kode.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gas-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#0F1523] border border-white/[0.09] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-white/[0.07] flex items-center justify-between gap-4">
          <div>
            <h2 id="gas-modal-title" className="text-base font-bold text-white">
              Konfigurasi Google Apps Script &amp; Multi-Toko
            </h2>
            <p className="text-xs text-slate-400">
              Hubungkan backend Web App (/exec) atau uji tampilan slug toko (?toko=...).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.05]"
            aria-label="Tutup pengaturan"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-3 flex items-center gap-2 border-b border-white/[0.06]">
          <button
            type="button"
            onClick={() => setActiveTab('config')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-t-lg text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'config'
                ? 'border-[var(--accent-color)] text-white'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Link2 size={14} />
            <span>Koneksi URL &amp; Slug</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('script')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-t-lg text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'script'
                ? 'border-[var(--accent-color)] text-white'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Code2 size={14} />
            <span>Template Backend Code.gs</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {errorMsg && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          {activeTab === 'config' ? (
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="gas-url-input" className="block text-xs font-semibold text-slate-300">
                  URL Web App Google Apps Script (<code className="font-mono-tabular">/exec</code>)
                </label>
                <input
                  id="gas-url-input"
                  type="url"
                  disabled={envLocked}
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs font-mono-tabular text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)] disabled:opacity-60"
                />
                {envLocked ? (
                  <p className="text-[11px] text-emerald-400">
                    URL saat ini dikunci oleh variabel environment VITE_GAS_URL.
                  </p>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    Disimpan secara lokal di browser Anda (localStorage CUSTOM_GAS_URL).
                  </p>
                )}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-white/[0.06]">
                <label htmlFor="slug-input" className="block text-xs font-semibold text-slate-300">
                  Slug Etalase Aktif (<code className="font-mono-tabular">?toko=</code>)
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Globe size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      id="slug-input"
                      type="text"
                      value={slugInput}
                      onChange={(e) => setSlugInput(e.target.value)}
                      placeholder="pusat"
                      className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#131B2E] border border-white/[0.08] text-xs font-mono-tabular text-white focus:outline-none focus:border-[var(--accent-color)]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSlugInput('pusat')}
                    className="px-3 h-10 rounded-xl text-xs font-semibold bg-[#131B2E] border border-white/[0.08] text-slate-300 hover:text-white"
                  >
                    pusat
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
                {!envLocked && urlInput ? (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 border border-rose-500/25 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 size={14} />
                    <span>Hapus URL Tersimpan</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#131B2E] text-slate-300 hover:text-white"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold"
                    style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
                  >
                    Simpan &amp; Muat Etalase
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#131B2E] border border-white/[0.07] p-4 space-y-2 text-xs text-slate-300 leading-relaxed">
                <p className="font-bold text-white">Langkah Deploy Backend Google Sheets:</p>
                <ol className="list-decimal list-inside space-y-1 text-slate-300">
                  <li>Buat Google Spreadsheet baru lalu buka menu <strong>Extensions → Apps Script</strong>.</li>
                  <li>Ganti isi file <code className="font-mono-tabular">Code.gs</code> dengan skrip di bawah ini.</li>
                  <li>Klik <strong>Deploy → New deployment</strong>, pilih tipe <strong>Web app</strong>.</li>
                  <li>Set <em>Execute as</em> ke <strong>Me</strong> dan <em>Who has access</em> ke <strong>Anyone</strong>.</li>
                  <li>Salin URL <code className="font-mono-tabular">/exec</code> ke tab <strong>Koneksi URL &amp; Slug</strong>. Login default Super Admin: <code className="font-mono-tabular">admin@pusat.id</code> / PIN <code className="font-mono-tabular">123456</code>.</li>
                </ol>
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="absolute right-3 top-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#1A243B] border border-white/10 text-white hover:bg-[#23304F]"
                >
                  {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  <span>{copied ? 'Tersalin!' : 'Salin Code.gs'}</span>
                </button>
                <pre className="p-4 pt-12 rounded-xl bg-[#080B12] border border-white/[0.08] text-[11px] font-mono-tabular text-slate-300 overflow-x-auto max-h-72 leading-relaxed">
                  {GAS_CODE_GS_TEMPLATE}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
