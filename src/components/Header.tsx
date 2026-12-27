import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AuthUser, PageRoute } from '../types';
import { Logo } from './Logo';

interface HeaderProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  user: AuthUser | null;
  onLogout: () => void;
}

const NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'about', label: 'About Us' },
  { route: 'contact', label: 'Contact Us' },
  { route: 'directory', label: 'Find Your Psychologist' },
  { route: 'learn', label: 'Learn Psychology' },
  { route: 'privacy', label: 'Privacy Policy' },
];

export const Header: React.FC<HeaderProps> = ({
  activeRoute,
  onNavigate,
  user,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: PageRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-[#123D2D]/10">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#123D2D] rounded-md py-1"
          aria-label="Go to The Psychology Stem home"
        >
          <Logo />
        </button>

        {/* Horizontal desktop tabs */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-1 xl:gap-2 min-w-0"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              activeRoute === item.route ||
              (item.route === 'directory' && activeRoute === 'psychologist-profile');
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative px-2.5 xl:px-3 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer rounded-md ${
                  isActive
                    ? 'text-[#123D2D]'
                    : 'text-[#252B27]/75 hover:text-[#123D2D] hover:bg-[#EAF2ED]/60'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-2.5 right-2.5 bottom-0.5 h-[2px] bg-[#123D2D] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right auth actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => handleNav('dashboard')}
                className="px-4 py-2 rounded-lg bg-[#123D2D] text-white text-[13px] font-medium hover:bg-[#245B43] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Dashboard
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="px-3.5 py-2 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-[13px] font-medium hover:bg-[#EAF2ED] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Log Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('login')}
                className="px-4 py-2 rounded-lg bg-[#123D2D] text-white text-[13px] font-medium hover:bg-[#245B43] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => handleNav('signup')}
                className="px-4 py-2 rounded-lg bg-[#123D2D] text-white text-[13px] font-medium hover:bg-[#245B43] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-lg text-[#123D2D] hover:bg-[#EAF2ED] transition-colors cursor-pointer"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#123D2D]/10 bg-white px-4 pt-3 pb-5 space-y-1 shadow-sm">
          {NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EAF2ED] text-[#123D2D]'
                    : 'text-[#252B27] hover:bg-[#F5F7F5]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-3 mt-2 border-t border-[#123D2D]/10 grid grid-cols-2 gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('dashboard')}
                  className="py-2.5 px-4 rounded-lg bg-[#123D2D] text-white text-sm font-medium cursor-pointer"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="py-2.5 px-4 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-sm font-medium cursor-pointer"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('login')}
                  className="py-2.5 px-4 rounded-lg bg-[#123D2D] text-white text-sm font-medium cursor-pointer"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('signup')}
                  className="py-2.5 px-4 rounded-lg bg-[#123D2D] text-white text-sm font-medium cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
