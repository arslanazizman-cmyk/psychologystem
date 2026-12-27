import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle } from 'lucide-react';
import type { SiteSettings } from '../types';
import { SocialIcons } from '../components/SocialIcons';
import { isValidEmail } from '../utils/validation';

interface ContactPageProps {
  settings: SiteSettings;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setConfirmation('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please provide a clear subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Your message should be at least 10 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, subject, message, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not send your message.');
      } else {
        setConfirmation(
          data.message || 'Thank you for contacting The Psychology Stem. We have received your message.',
        );
        setFullName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setError('Network error while sending your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white py-14 lg:py-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#123D2D] tracking-tight">
            Contact Us
          </h1>
          <p className="mt-4 text-base text-[#252B27]/85">
            Have a question about courses, SPSS resources, psychologist verification, or online
            appointments? Send us a secure message below.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-[#123D2D]/12 bg-white p-6 sm:p-8 space-y-5"
              noValidate
            >
              {/* Hidden honeypot for spam bots */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Leave empty</label>
                <input
                  id="contact-website"
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div>
                <label htmlFor="contact-name" className="block text-sm font-medium text-[#123D2D]">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="mt-1.5 w-full rounded-lg border border-[#123D2D]/20 px-4 py-2.5 text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#123D2D]"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-medium text-[#123D2D]">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-lg border border-[#123D2D]/20 px-4 py-2.5 text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#123D2D]"
                />
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-sm font-medium text-[#123D2D]">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Course enrolment, Psychologist verification"
                  className="mt-1.5 w-full rounded-lg border border-[#123D2D]/20 px-4 py-2.5 text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#123D2D]"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-[#123D2D]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Please share your question (do not send emergency or confidential clinical records via this general form)."
                  className="mt-1.5 w-full rounded-lg border border-[#123D2D]/20 px-4 py-2.5 text-sm text-[#252B27] focus:outline-none focus:ring-2 focus:ring-[#123D2D]"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
                  {error}
                </p>
              )}

              {confirmation && (
                <div
                  role="status"
                  className="rounded-lg bg-[#EAF2ED] border border-[#123D2D]/20 px-4 py-3.5 text-sm text-[#123D2D] flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{confirmation}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#123D2D] text-white text-sm font-semibold hover:bg-[#245B43] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Sending Message...' : 'Submit Message'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl bg-[#F5F7F5] p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
                Contact Details
              </h2>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#123D2D] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-[#252B27]/65">Email Address</p>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="text-sm font-medium text-[#123D2D] hover:underline"
                  >
                    {settings.contactEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-[#123D2D] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-medium text-[#252B27]/65">WhatsApp Number</p>
                  <p className="text-sm text-[#252B27]">
                    {settings.whatsappNumber || 'Not yet configured (editable in Admin Settings)'}
                  </p>
                </div>
              </div>

              {settings.mapsConfigured && settings.businessAddress && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#123D2D] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-[#252B27]/65">Office Address</p>
                    <p className="text-sm text-[#252B27]">{settings.businessAddress}</p>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#123D2D]/10">
                <p className="text-xs font-medium text-[#252B27]/65 mb-3">Social Media</p>
                <SocialIcons links={settings.socialLinks} />
              </div>
            </div>

            {settings.mapsConfigured && settings.businessAddress && (
              <div className="rounded-xl border border-[#123D2D]/12 p-6 bg-white">
                <h3 className="font-display text-lg font-semibold text-[#123D2D]">
                  Configured Location
                </h3>
                <p className="mt-2 text-sm text-[#252B27]/80">{settings.businessAddress}</p>
                <p className="mt-2 text-xs text-[#252B27]/60">
                  Interactive map embed activates once your Google Maps API key is added to
                  environment settings.
                </p>
              </div>
            )}

            <div className="rounded-xl bg-[#EAF2ED] p-6">
              <h3 className="font-display text-lg font-semibold text-[#123D2D]">
                Emergency Support Notice
              </h3>
              <p className="mt-2 text-sm text-[#252B27]/85 leading-relaxed">
                This contact form is monitored for platform, educational, and scheduling inquiries
                only. If you or someone else is in immediate crisis, please contact your local
                emergency services or hospital immediately.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
