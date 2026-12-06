import React from 'react';
import {
  Bell,
  Car,
  Globe,
  ShieldCheck,
  Signal,
  SignalLow,
  User,
  UserCheck,
  ShieldAlert,
  Type,
} from 'lucide-react';
import { useVeloCab } from '../../context/VeloCabContext';
import { LANGUAGES, TRANSLATIONS } from '../../data/translations';

export default function Header() {
  const {
    role,
    setRole,
    language,
    setLanguage,
    largeText,
    setLargeText,
    lowNetworkMode,
    setLowNetworkMode,
    user,
    notifications,
    setAuthModalOpen,
    setProfileDrawerOpen,
    setNotifDrawerOpen,
  } = useVeloCab();

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const roles = [
    { id: 'rider', label: t.riderRole, icon: User },
    { id: 'driver', label: t.driverRole, icon: Car },
    { id: 'admin', label: t.adminRole, icon: ShieldAlert },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-fuchsia-300/15 bg-[#07040f]/80 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 via-fuchsia-500 to-amber-400 text-slate-950 shadow-glow">
            <Car className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-white">
                VeloCab{' '}
                <span className="bg-gradient-to-r from-rose-400 via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">
                  3D
                </span>
              </span>
              <span className="hidden rounded-full border border-amber-300/30 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200 sm:inline-flex">
                <ShieldCheck className="mr-1 h-3 w-3 text-teal-300" />
                {t.brandTag}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 sm:hidden">{t.brandTag}</p>
          </div>
        </div>

        {/* Role Switcher */}
        <nav
          aria-label="Role Switcher"
          className="order-3 flex w-full items-center justify-center gap-1 rounded-2xl border border-fuchsia-300/15 bg-[#120b24]/90 p-1 sm:order-2 sm:w-auto"
        >
          {roles.map((r) => {
            const Icon = r.icon;
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setRole(r.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all sm:flex-initial ${
                  active
                    ? 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400 text-slate-950 shadow-glow'
                    : 'text-slate-300 hover:bg-fuchsia-500/10 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{r.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Utility Controls */}
        <div className="order-2 flex items-center gap-1.5 sm:order-3 sm:gap-2">
          <button
            type="button"
            onClick={() => setLowNetworkMode((p) => !p)}
            title="Toggle Live 4G/5G vs Low-Network 2G-SMS Fallback Mode"
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
              lowNetworkMode
                ? 'border-amber-400/45 bg-amber-500/15 text-amber-200'
                : 'border-teal-400/35 bg-teal-500/10 text-teal-200'
            }`}
          >
            {lowNetworkMode ? <SignalLow className="h-3.5 w-3.5" /> : <Signal className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{lowNetworkMode ? t.smsMode : t.liveMode}</span>
          </button>

          <div className="relative flex items-center rounded-xl border border-fuchsia-300/15 bg-white/[0.05] px-2 py-1">
            <Globe className="mr-1 h-3.5 w-3.5 text-rose-300" />
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="cursor-pointer bg-transparent text-[11px] font-semibold text-slate-100 focus:outline-none"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#120b24] text-slate-100">
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setLargeText((p) => !p)}
            title="Large-Text Accessibility Mode"
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
              largeText
                ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                : 'border-fuchsia-300/15 bg-white/[0.05] text-slate-300 hover:text-white'
            }`}
          >
            <Type className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{t.largeText}</span>
          </button>

          <button
            type="button"
            onClick={() => setNotifDrawerOpen(true)}
            aria-label="Notifications"
            className="relative rounded-xl border border-fuchsia-300/15 bg-white/[0.05] p-1.5 text-slate-200 transition hover:border-rose-400/50 hover:text-amber-300"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-rose-500 to-amber-400 text-[10px] font-bold text-slate-950">
                {unreadCount}
              </span>
            )}
          </button>

          {user.isAuthenticated ? (
            <button
              type="button"
              onClick={() => setProfileDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-2.5 py-1.5 text-xs font-semibold text-rose-100 transition hover:bg-rose-500/20"
            >
              <UserCheck className="h-3.5 w-3.5 text-amber-300" />
              <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="btn-primary px-3 py-1.5 text-xs"
            >
              {t.loginBtn}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
