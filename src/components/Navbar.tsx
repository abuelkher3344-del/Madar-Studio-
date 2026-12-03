import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView } from '../types/editor';
import type { TranslationPack } from '../i18n/translations';

interface NavbarProps {
  t: TranslationPack;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onPrimaryAction: () => void;
  primaryLabel?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  t,
  activeView,
  onNavigate,
  onPrimaryAction,
  primaryLabel,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const links: { view: AppView; label: string }[] = [
    { view: 'landing', label: t.nav.home },
    { view: 'studio', label: t.nav.studio },
    { view: 'tutorials', label: t.nav.tutorials },
    { view: 'cloud', label: t.nav.cloud },
    { view: 'support', label: t.nav.support },
  ];

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 dark:border-white/8 bg-[#F6F7F9]/95 dark:bg-[#0B0D11]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="font-display text-lg font-bold tracking-tight text-neutral-950 dark:text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
        >
          {t.brand}
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {links.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'text-neutral-950 dark:text-white font-semibold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-amber-500" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="rounded-lg bg-amber-500 px-4 py-2 text-xs sm:text-sm font-semibold text-neutral-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {primaryLabel || t.nav.openStudio}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-neutral-700 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-neutral-200 dark:border-white/8 bg-white dark:bg-[#11141B] px-4 py-3 space-y-1">
          {links.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => handleNav(item.view)}
              className={`block w-full text-start rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                activeView === item.view
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 font-semibold'
                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
