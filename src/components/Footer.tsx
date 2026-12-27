import React from 'react';
import type { PageRoute, SiteSettings } from '../types';
import { Logo } from './Logo';
import { SocialIcons } from './SocialIcons';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  settings: SiteSettings;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, settings }) => {
  return (
    <footer className="bg-[#123D2D] text-white mt-auto">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Logo inverted />
            <p className="text-sm text-[#EAF2ED]/85 leading-relaxed max-w-xs">
              Connecting psychology students, professional psychologists, and individuals seeking
              ethical, evidence-informed mental health support and education.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm text-[#EAF2ED]/85">
              {(
                [
                  ['home', 'Home'],
                  ['about', 'About Us'],
                  ['directory', 'Find Your Psychologist'],
                  ['learn', 'Learn Psychology'],
                  ['contact', 'Contact Us'],
                  ['privacy', 'Privacy Policy'],
                ] as [PageRoute, string][]
              ).map(([route, label]) => (
                <li key={route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(route)}
                    className="hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Contact Details</h3>
            <div className="space-y-2.5 text-sm text-[#EAF2ED]/85">
              <p>
                Email:{' '}
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-white underline underline-offset-2"
                >
                  {settings.contactEmail}
                </a>
              </p>
              <p>
                WhatsApp:{' '}
                <span>{settings.whatsappNumber || 'Configurable in Admin Settings'}</span>
              </p>
              {settings.businessAddress && <p>Address: {settings.businessAddress}</p>}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Follow Us</h3>
            <p className="text-xs text-[#EAF2ED]/75 mb-3">
              Editable placeholder channels ready for your official handles.
            </p>
            <SocialIcons links={settings.socialLinks} inverted />
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#EAF2ED]/75">
          <p>© {new Date().getFullYear()} The Psychology Stem. All rights reserved.</p>
          <p>
            Not a crisis emergency service. If you are in immediate danger, contact local emergency
            services.
          </p>
        </div>
      </div>
    </footer>
  );
};
