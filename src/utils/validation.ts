export const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
export const DATE_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= 160 && EMAIL_REGEX.test(trimmed);
}

export function isValidSafeUrl(url: string): boolean {
  if (!url || url === '#') return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatCurrency(amount: number, currency: 'PKR' | 'USD'): string {
  if (currency === 'PKR') {
    return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
  }
  return `USD $${amount.toFixed(0)}`;
}

export interface SlotBookingCheckInput {
  psychologistId: string;
  date: string;
  timeSlot: string;
  existingBookings: {
    psychologistId: string;
    date: string;
    timeSlot: string;
    status: string;
  }[];
}

export function isSlotAlreadyBooked(input: SlotBookingCheckInput): boolean {
  return input.existingBookings.some(
    (b) =>
      b.psychologistId === input.psychologistId &&
      b.date === input.date &&
      b.timeSlot === input.timeSlot &&
      b.status !== 'cancelled',
  );
}

export function calculateAppointmentFee(
  currency: 'PKR' | 'USD',
  feePkr: number,
  feeUsd: number,
): number {
  return currency === 'PKR' ? feePkr : feeUsd;
}

export function getPaymentMethodLabel(method: string): string {
  switch (method) {
    case 'jazzcash':
      return 'JazzCash Mobile Wallet';
    case 'easypaisa':
      return 'Easypaisa Mobile Account';
    case 'bank_transfer':
      return 'Bank Transfer (Pakistan)';
    case 'pk_card':
      return 'Debit / Credit Card (Pakistan)';
    case 'stripe_international':
      return 'Stripe International Checkout';
    case 'visa_mastercard':
      return 'Visa / Mastercard International';
    default:
      return method;
  }
}

export function getPaymentStatusLabel(status: string): string {
  switch (status) {
    case 'verified':
      return 'Verified by Gateway';
    case 'pending_verification':
      return 'Pending Gateway Verification';
    case 'awaiting_gateway':
      return 'Awaiting Gateway Callback';
    case 'refunded':
      return 'Refunded';
    default:
      return status;
  }
}

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function getTodayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
