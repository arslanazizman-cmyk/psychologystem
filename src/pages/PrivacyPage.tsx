import React from 'react';
import type { SiteSettings } from '../types';

interface PrivacyPageProps {
  settings: SiteSettings;
}

const SECTIONS = [
  {
    title: '1. Information Collection',
    body: 'We collect only the information necessary to deliver psychology education, account authentication, appointment coordination, and administrative support. During registration, we avoid collecting unnecessary sensitive clinical history.',
  },
  {
    title: '2. Account Information',
    body: 'Account records include your name, email address, chosen role (student, client, or psychologist), and optional academic or professional fields you provide such as university, degree programme, or licensing credentials.',
  },
  {
    title: '3. Personal Data Protection',
    body: 'User credentials are protected with cryptographic password hashing on the server or delegated to Google Sign-In. Personally identifiable information (PII) such as email and phone numbers is separated from public-facing directory profiles.',
  },
  {
    title: '4. Appointment Information',
    body: 'Appointment date, time slot, consultation type, optional brief reason for consultation, and status are accessible exclusively to the assigned client, the assigned psychologist, and authorized administrators when required for dispute resolution or verification.',
  },
  {
    title: '5. Payment Information',
    body: 'The Psychology Stem never stores raw credit card numbers, CVV security codes, or mobile wallet PINs. When live payment gateways (such as Stripe, JazzCash, or Easypaisa) are configured via environment variables, transactions are verified solely through authenticated gateway callbacks.',
  },
  {
    title: '6. Communication Data',
    body: 'Private text messages and WebRTC call signalling between an assigned client and psychologist are isolated to room channels restricted by server-side authorization checks. Other users cannot access or inspect private consultation rooms.',
  },
  {
    title: '7. Psychological Consultation Confidentiality',
    body: 'Because mental health consultations involve sensitive personal matters, clients should provide explicit consent before starting online sessions and avoid posting private health details on public forms or review sections. Psychologists are expected to uphold the confidentiality standards of their applicable licensing bodies.',
  },
  {
    title: '8. Cookies and Local Storage',
    body: 'Session authentication tokens for custom server logins are maintained in active browser memory to reduce exposure. Essential technical storage may be used only to preserve user interface preferences or active learning progress.',
  },
  {
    title: '9. Data Sharing and Third-Party Services',
    body: 'We do not sell personal data or psychological consultation details to advertisers. Data is processed only by essential infrastructure services (such as hosting, authentication, database storage, and configured payment providers) required to operate the platform.',
  },
  {
    title: '10. Data Security Safeguards',
    body: 'Safeguards include role-based access control, rate limiting, server-side input validation, parameterized database security rules, HTTPS transport in production, and administrative audit logs for sensitive verification actions.',
  },
  {
    title: '11. Your Rights',
    body: 'Subject to applicable laws in your jurisdiction, you may request access to, correction of, or export of your personal account records, as well as withdrawal of consent for optional communications.',
  },
  {
    title: '12. Account Deletion',
    body: 'You may request deletion of your account and personal profile by contacting the platform administrator. Certain transaction or audit records may be retained where required by accounting, legal, or clinical record-keeping rules.',
  },
];

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ settings }) => {
  return (
    <div className="bg-white py-14 lg:py-20">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#123D2D] tracking-tight">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-[#252B27]/70">
          Last updated: December 2026 · The Psychology Stem
        </p>

        <div className="mt-8 rounded-xl bg-[#EAF2ED] p-6 text-sm text-[#123D2D] leading-relaxed">
          <strong>Important Notice:</strong> This policy template outlines the privacy architecture
          and confidentiality practices of The Psychology Stem. It must be reviewed by qualified
          legal counsel to verify compliance with applicable local and international data protection
          and telehealth laws (such as Pakistan’s data/telehealth requirements, GDPR, or HIPAA where
          relevant) before live commercial operation.
        </div>

        <div className="mt-10 divide-y divide-[#123D2D]/10">
          {SECTIONS.map((sec) => (
            <section key={sec.title} className="py-6">
              <h2 className="font-display text-xl font-semibold text-[#123D2D]">{sec.title}</h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#252B27]/85 leading-relaxed">
                {sec.body}
              </p>
            </section>
          ))}

          <section className="py-6">
            <h2 className="font-display text-xl font-semibold text-[#123D2D]">
              13. Contact Information
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#252B27]/85 leading-relaxed">
              For privacy requests, data corrections, or account deletion inquiries, please contact{' '}
              <a
                href={`mailto:${settings.contactEmail}`}
                className="font-medium text-[#123D2D] underline"
              >
                {settings.contactEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
