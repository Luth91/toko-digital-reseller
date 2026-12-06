import React from 'react';
import {Menu, Settings, Store, UserCheck, LogIn, LayoutDashboard} from 'lucide-react';
import type {AppView, AuthUser, StoreDesign} from '../types/store';
import {SafeImage} from './SafeImage';
import {sanitizeHttpUrl} from '../utils/security';

interface TopHeaderProps {
  design: StoreDesign;
  activeSlug: string;
  currentView: AppView;
  authUser: AuthUser | null;
  hasGasUrl: boolean;
  onToggleMobileMenu: () => void;
  onNavigate: (view: AppView) => void;
  onOpenGasModal: () => void;
  onSwitchSlug: (slug: string) => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  design,
  activeSlug,
  currentView,
  authUser,
  hasGasUrl,
  onToggleMobileMenu,
  onNavigate,
  onOpenGasModal,
  onSwitchSlug,
}) => {
  const logoSrc = sanitizeHttpUrl(design.logo_url);

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-white/[0.07] bg-[#0B0F19]/95 backdrop-blur-md px-4 lg:px-6 flex items-center justify-between gap-4">
      {/* Zone 1: Brand wordmark + mobile menu */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        {currentView === 'storefront' && (
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/[0.08] bg-[#131B2E] text-slate-200 hover:bg-[#1A243B] transition-colors"
            aria-label="Buka menu kategori"
          >
            <Menu size={18} />
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigate('storefront')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-color)] rounded-lg"
        >
          {logoSrc ? (
            <SafeImage
              src={logoSrc}
              alt={design.nama_toko}
              className="w-8 h-8 rounded-lg object-cover border border-white/10 shrink-0"
              iconSize={16}
            />
          ) : (
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-sm"
              style={{
                backgroundColor: 'var(--accent-color)',
                color: 'var(--accent-contrast)',
              }}
            >
              <Store size={17} />
            </div>
          )}
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-white whitespace-nowrap truncate max-w-[180px] sm:max-w-[260px]">
            {design.nama_toko || 'Etalase Digital'}
          </span>
        </button>
      </div>

      {/* Zone 2: Navigation & active storefront slug */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
        <button
          type="button"
          onClick={() => onNavigate('storefront')}
          className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
            currentView === 'storefront' ? 'text-white font-semibold' : 'text-slate-400'
          }`}
        >
          Etalase
        </button>
        {authUser && (
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
              currentView === 'dashboard' ? 'text-white font-semibold' : 'text-slate-400'
            }`}
          >
            {authUser.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Dashboard Toko'}
          </button>
        )}
        {authUser?.role === 'SUPER_ADMIN' ? (
          <button
            type="button"
            onClick={onOpenGasModal}
            className="whitespace-nowrap shrink-0 text-slate-400 hover:text-white transition-colors font-mono-tabular text-xs"
            title="Klik untuk ganti slug toko (?toko=...) atau konfigurasi server GAS"
          >
            ?toko={activeSlug}
          </button>
        ) : (
          <span className="whitespace-nowrap shrink-0 text-slate-400 font-mono-tabular text-xs">
            ?toko={activeSlug}
          </span>
        )}
        {activeSlug !== 'pusat' && (
          <button
            type="button"
            onClick={() => onSwitchSlug('pusat')}
            className="whitespace-nowrap shrink-0 text-slate-400 hover:text-white transition-colors text-xs"
          >
            Lihat Pusat
          </button>
        )}
      </nav>

      {/* Zone 3: Primary Action + Super Admin GAS Config button */}
      <div className="flex items-center gap-2.5 shrink-0">
        {authUser?.role === 'SUPER_ADMIN' && (
          <button
            type="button"
            onClick={onOpenGasModal}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
              hasGasUrl
                ? 'border-white/[0.08] bg-[#131B2E] text-slate-300 hover:text-white hover:bg-[#1A243B]'
                : 'border-amber-400/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
            }`}
            title="Konfigurasi Server GAS"
            aria-label="Konfigurasi Server GAS"
          >
            <Settings size={16} />
          </button>
        )}

        {authUser ? (
          <button
            type="button"
            onClick={() => onNavigate(currentView === 'dashboard' ? 'storefront' : 'dashboard')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent-color)',
              color: 'var(--accent-contrast)',
            }}
          >
            {currentView === 'dashboard' ? (
              <>
                <Store size={14} />
                <span>Lihat Etalase</span>
              </>
            ) : (
              <>
                <LayoutDashboard size={14} />
                <span>{authUser.nama.split(' ')[0]}</span>
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--accent-color)',
              color: 'var(--accent-contrast)',
            }}
          >
            {currentView === 'login' ? <UserCheck size={14} /> : <LogIn size={14} />}
            <span>Login</span>
          </button>
        )}
      </div>
    </header>
  );
};
