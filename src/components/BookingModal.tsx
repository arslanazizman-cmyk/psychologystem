import React, { useEffect, useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, X } from 'lucide-react';
import type {
  AppointmentRecord,
  AuthUser,
  PaymentMethodId,
  PsychologistProfile,
  SiteSettings,
} from '../types';
import {
  formatCurrency,
  getPaymentMethodLabel,
  getPaymentStatusLabel,
  getTodayIsoDate,
} from '../utils/validation';

interface BookingModalProps {
  psychologist: PsychologistProfile;
  user: AuthUser | null;
  token: string | null;
  settings: SiteSettings;
  onClose: () => void;
  onRequireLogin: () => void;
  onBooked: (apt: AppointmentRecord) => void;
}

const PK_METHODS: { id: PaymentMethodId; label: string; subtitle: string }[] = [
  { id: 'jazzcash', label: 'JazzCash', subtitle: 'Pakistan mobile wallet' },
  { id: 'easypaisa', label: 'Easypaisa', subtitle: 'Pakistan mobile account' },
  { id: 'pk_card', label: 'Debit / Credit Card', subtitle: 'Domestic card gateway' },
  { id: 'bank_transfer', label: 'Bank Transfer', subtitle: 'Verified manual reference' },
];

const INTL_METHODS: { id: PaymentMethodId; label: string; subtitle: string }[] = [
  { id: 'visa_mastercard', label: 'Visa / Mastercard', subtitle: 'International card checkout' },
  { id: 'stripe_international', label: 'Stripe Checkout', subtitle: 'Global hosted payment' },
];

export const BookingModal: React.FC<BookingModalProps> = ({
  psychologist,
  user,
  token,
  settings,
  onClose,
  onRequireLogin,
  onBooked,
}) => {
  const [step, setStep] = useState<'details' | 'payment' | 'receipt'>('details');
  const [consultationType, setConsultationType] = useState<'online' | 'in_person'>(
    psychologist.consultationTypes.includes('online') ? 'online' : 'in_person',
  );
  const [date, setDate] = useState(getTodayIsoDate());
  const [timeSlot, setTimeSlot] = useState(psychologist.availabilitySlots[0] || '10:00 AM');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [currency, setCurrency] = useState<'PKR' | 'USD'>('PKR');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('jazzcash');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{
    appointment: AppointmentRecord;
    notice: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch(
      `/api/appointments/booked-slots/${encodeURIComponent(psychologist.id)}?date=${encodeURIComponent(date)}`,
    )
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const slots = (data.bookedSlots || []).map((b: { timeSlot: string }) => b.timeSlot);
        setBookedSlots(slots);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [psychologist.id, date]);

  const fee =
    currency === 'PKR' ? psychologist.consultationFeePkr : psychologist.consultationFeeUsd;

  const handleContinueToPayment = () => {
    setError('');
    if (!user || !token) {
      onRequireLogin();
      return;
    }
    if (!date) {
      setError('Please select a consultation date.');
      return;
    }
    if (bookedSlots.includes(timeSlot)) {
      setError('This time slot is already booked. Please choose another slot.');
      return;
    }
    if (!consentChecked) {
      setError('Please confirm the privacy and informed-consent notice before continuing.');
      return;
    }
    setStep('payment');
  };

  const handleConfirmBooking = async () => {
    if (!user || !token) {
      onRequireLogin();
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          psychologistId: psychologist.id,
          consultationType,
          date,
          timeSlot,
          reason,
          currency,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not complete appointment request.');
      } else {
        setReceipt({ appointment: data.appointment, notice: data.paymentNotice });
        onBooked(data.appointment);
        setStep('receipt');
      }
    } catch {
      setError('Network error while creating appointment. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-xl border border-[#123D2D]/15">
        <div className="sticky top-0 bg-white border-b border-[#123D2D]/10 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="booking-modal-title" className="font-display text-xl font-semibold text-[#123D2D]">
              Book Appointment
            </h2>
            <p className="text-xs text-[#252B27]/70">
              {psychologist.fullName} · {psychologist.specialization}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="p-2 rounded-lg text-[#252B27] hover:bg-[#EAF2ED] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {step === 'details' && (
            <>
              <div>
                <label className="block text-sm font-medium text-[#123D2D] mb-2">
                  Consultation Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {psychologist.consultationTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setConsultationType(type)}
                      className={`py-2.5 px-4 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                        consultationType === type
                          ? 'bg-[#123D2D] text-white border-[#123D2D]'
                          : 'bg-white text-[#252B27] border-[#123D2D]/20 hover:bg-[#EAF2ED]'
                      }`}
                    >
                      {type === 'online' ? 'Online Consultation' : 'In-Person Session'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="book-date" className="block text-sm font-medium text-[#123D2D] mb-1.5">
                    Select Date
                  </label>
                  <input
                    id="book-date"
                    type="date"
                    min={getTodayIsoDate()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm text-[#252B27]"
                  />
                </div>
                <div>
                  <label htmlFor="book-currency" className="block text-sm font-medium text-[#123D2D] mb-1.5">
                    Currency
                  </label>
                  <select
                    id="book-currency"
                    value={currency}
                    onChange={(e) => {
                      const next = e.target.value as 'PKR' | 'USD';
                      setCurrency(next);
                      setPaymentMethod(next === 'PKR' ? 'jazzcash' : 'visa_mastercard');
                    }}
                    className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm text-[#252B27]"
                  >
                    <option value="PKR">PKR ({formatCurrency(psychologist.consultationFeePkr, 'PKR')})</option>
                    <option value="USD">USD ({formatCurrency(psychologist.consultationFeeUsd, 'USD')})</option>
                  </select>
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-[#123D2D] mb-2">Available Time Slots</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {psychologist.availabilitySlots.map((slot) => {
                    const taken = bookedSlots.includes(slot);
                    const selected = timeSlot === slot && !taken;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={taken}
                        onClick={() => setTimeSlot(slot)}
                        className={`py-2 px-3 rounded-lg border font-mono text-xs tabular-nums transition-colors ${
                          taken
                            ? 'bg-[#F5F7F5] text-[#252B27]/40 border-[#123D2D]/10 line-through cursor-not-allowed'
                            : selected
                              ? 'bg-[#123D2D] text-white border-[#123D2D] cursor-pointer'
                              : 'bg-white text-[#252B27] border-[#123D2D]/20 hover:bg-[#EAF2ED] cursor-pointer'
                        }`}
                      >
                        {slot}
                        {taken ? ' (Booked)' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="book-reason" className="block text-sm font-medium text-[#123D2D] mb-1.5">
                  Brief Reason for Consultation (Optional)
                </label>
                <textarea
                  id="book-reason"
                  rows={3}
                  maxLength={500}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Optional topic you would like to focus on..."
                  className="w-full rounded-lg border border-[#123D2D]/20 px-3.5 py-2.5 text-sm text-[#252B27]"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl bg-[#EAF2ED]/70 p-4 text-xs text-[#123D2D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 accent-[#123D2D]"
                />
                <span>
                  I understand this platform respects consultation privacy and is not an emergency
                  crisis service. My appointment details will be shared only with the assigned
                  psychologist.
                </span>
              </label>

              {error && (
                <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-800">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-[#123D2D]/10">
                <div>
                  <p className="text-xs text-[#252B27]/65">Consultation Fee</p>
                  <p className="font-display text-xl font-semibold text-[#123D2D] tabular-nums">
                    {formatCurrency(fee, currency)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleContinueToPayment}
                  className="px-6 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold hover:bg-[#245B43] cursor-pointer"
                >
                  {user ? 'Review & Payment' : 'Log In to Book'}
                </button>
              </div>
            </>
          )}

          {step === 'payment' && (
            <>
              <div className="rounded-xl bg-[#F5F7F5] p-5 text-sm space-y-2">
                <h3 className="font-semibold text-[#123D2D]">Appointment Summary</h3>
                <div className="grid grid-cols-2 gap-2 text-xs text-[#252B27]/85">
                  <span>Psychologist</span>
                  <span className="font-medium text-right">{psychologist.fullName}</span>
                  <span>Format</span>
                  <span className="font-medium text-right">
                    {consultationType === 'online' ? 'Online Consultation' : 'In-Person'}
                  </span>
                  <span>Schedule</span>
                  <span className="font-mono font-medium text-right tabular-nums">
                    {date} · {timeSlot}
                  </span>
                  <span>Total Fee</span>
                  <span className="font-mono font-semibold text-[#123D2D] text-right tabular-nums">
                    {formatCurrency(fee, currency)}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-semibold text-[#123D2D] mb-2">
                    Pakistan Payment Methods
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PK_METHODS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setCurrency('PKR');
                          setPaymentMethod(m.id);
                        }}
                        className={`text-left p-3.5 rounded-lg border cursor-pointer transition-colors ${
                          paymentMethod === m.id
                            ? 'border-[#123D2D] bg-[#EAF2ED]'
                            : 'border-[#123D2D]/15 bg-white hover:bg-[#F5F7F5]'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#123D2D]">{m.label}</p>
                        <p className="text-xs text-[#252B27]/70">{m.subtitle}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-[#123D2D] mb-2">
                    International Payment Methods
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {INTL_METHODS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setCurrency('USD');
                          setPaymentMethod(m.id);
                        }}
                        className={`text-left p-3.5 rounded-lg border cursor-pointer transition-colors ${
                          paymentMethod === m.id
                            ? 'border-[#123D2D] bg-[#EAF2ED]'
                            : 'border-[#123D2D]/15 bg-white hover:bg-[#F5F7F5]'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#123D2D]">{m.label}</p>
                        <p className="text-xs text-[#252B27]/70">{m.subtitle}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {(() => {
                const hasActiveGateway =
                  settings.gatewayStatus.stripeConfigured ||
                  settings.gatewayStatus.jazzcashConfigured ||
                  settings.gatewayStatus.easypaisaConfigured;
                return (
                  <>
                    <div className="rounded-xl bg-[#EAF2ED]/75 p-4 flex items-start gap-2.5 text-xs text-[#123D2D]">
                      <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">
                          {hasActiveGateway
                            ? 'Secure Payment Notice'
                            : 'Online Payment Deferred — Pay Later'}
                        </p>
                        <p className="mt-1 leading-relaxed">
                          We never ask for or store raw credit card numbers, CVVs, or mobile wallet PINs.
                          {!hasActiveGateway
                            ? ' Online payment gateways are paused for now. You can skip payment and request your appointment slot without being charged; payment gateways can be activated later.'
                            : ' Final confirmation happens only after verified payment gateway callback.'}
                        </p>
                      </div>
                    </div>

                    {error && (
                      <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-800">
                        {error}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#123D2D]/10">
                      <button
                        type="button"
                        onClick={() => setStep('details')}
                        className="px-4 py-2.5 rounded-lg border border-[#123D2D]/20 text-[#123D2D] text-sm font-medium cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleConfirmBooking}
                        className="px-6 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold hover:bg-[#245B43] disabled:opacity-60 cursor-pointer"
                      >
                        {submitting
                          ? 'Submitting...'
                          : !hasActiveGateway
                            ? 'Skip Payment & Request Slot'
                            : 'Confirm Appointment Request'}
                      </button>
                    </div>
                  </>
                );
              })()}
            </>
          )}

          {step === 'receipt' && receipt && (
            <div className="space-y-5">
              <div className="rounded-xl bg-[#EAF2ED] p-5 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-[#123D2D] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#123D2D]">
                    Appointment Request Recorded
                  </h3>
                  <p className="mt-1 text-sm text-[#252B27]/85">{receipt.notice}</p>
                </div>
              </div>

              <div className="rounded-xl border border-[#123D2D]/15 p-5 space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#252B27]/65">Reference</span>
                  <span className="font-mono font-semibold text-[#123D2D]">
                    {receipt.appointment.paymentReference}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#252B27]/65">Psychologist</span>
                  <span className="font-medium">{receipt.appointment.psychologistName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#252B27]/65">Schedule</span>
                  <span className="font-mono tabular-nums">
                    {receipt.appointment.date} · {receipt.appointment.timeSlot}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#252B27]/65">Payment Method</span>
                  <span>{getPaymentMethodLabel(receipt.appointment.paymentMethod)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#252B27]/65">Payment Status</span>
                  <span className="font-medium text-[#245B43]">
                    {getPaymentStatusLabel(receipt.appointment.paymentStatus)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#123D2D]/10">
                  <span className="font-medium text-[#123D2D]">Fee Amount</span>
                  <span className="font-mono font-semibold text-[#123D2D] tabular-nums">
                    {formatCurrency(receipt.appointment.feeAmount, receipt.appointment.currency)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className="text-xs text-[#252B27]/65 flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-[#123D2D]" />
                  Receipt saved in your dashboard.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
