import React, {useState} from 'react';
import {ArrowLeft, KeyRound, Loader2, Lock, Mail, AlertCircle} from 'lucide-react';
import type {AuthCredentials, AuthUser} from '../types/store';
import {loginUser} from '../services/gasApi';

interface LoginViewProps {
  hasGasUrl: boolean;
  onLoginSuccess: (user: AuthUser, credentials: AuthCredentials) => void;
  onBackToStorefront: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({
  hasGasUrl,
  onLoginSuccess,
  onBackToStorefront,
}) => {
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!hasGasUrl) {
      setErrorMsg('URL Google Apps Script (/exec) belum dikonfigurasi. Silakan atur terlebih dahulu.');
      return;
    }

    if (!email.trim() || !pin.trim()) {
      setErrorMsg('Email dan Password/PIN wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      const credentials: AuthCredentials = {email: email.trim(), pin: pin.trim()};
      const res = await loginUser(credentials);
      if (!res.user) {
        throw new Error('Data akun tidak ditemukan dalam respons server.');
      }
      onLoginSuccess(res.user, credentials);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal masuk ke portal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl bg-[#0F1523] border border-white/[0.08] p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Etalase</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center mb-3"
            style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
          >
            <Lock size={20} />
          </div>
          <h1 className="text-xl font-bold text-white">Login</h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            Masuk menggunakan Email dan PIN yang terdaftar untuk mengelola etalase.
          </p>
        </div>

        {!hasGasUrl && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3.5 text-xs text-amber-200 flex items-start gap-2.5">
            <AlertCircle size={16} className="shrink-0 mt-0.5 text-amber-400" />
            <span>Server belum terhubung. Silakan hubungi Super Admin untuk konfigurasi server.</span>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 text-xs text-rose-200 flex items-start gap-2.5">
            <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-300">
              Email Akun
            </label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@domain.com"
                className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#131B2E] border border-white/[0.08] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="login-pin" className="block text-xs font-semibold text-slate-300">
              Password / PIN
            </label>
            <div className="relative">
              <KeyRound size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="login-pin"
                type="password"
                required
                autoComplete="current-password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN atau password"
                className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#131B2E] border border-white/[0.08] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-color)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] disabled:opacity-60"
            style={{backgroundColor: 'var(--accent-color)', color: 'var(--accent-contrast)'}}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Memverifikasi...</span>
              </>
            ) : (
              <span>Masuk ke Dashboard</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
