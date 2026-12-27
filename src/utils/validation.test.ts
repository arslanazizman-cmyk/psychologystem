import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidEmail,
  isValidSafeUrl,
  isSlotAlreadyBooked,
  formatCurrency,
  calculateAppointmentFee,
} from './validation';

test('isValidEmail accepts valid addresses and rejects malformed strings', () => {
  assert.equal(isValidEmail('student@university.edu.pk'), true);
  assert.equal(isValidEmail('bad-email'), false);
  assert.equal(isValidEmail(''), false);
});

test('isValidSafeUrl blocks javascript and data schemes', () => {
  assert.equal(isValidSafeUrl('https://youtube.com/@example'), true);
  assert.equal(isValidSafeUrl('#'), true);
  assert.equal(isValidSafeUrl('javascript:alert(1)'), false);
  assert.equal(isValidSafeUrl('data:text/html,hi'), false);
});

test('isSlotAlreadyBooked detects active conflict and ignores cancelled bookings', () => {
  const existing = [
    { psychologistId: 'psy-1', date: '2026-12-30', timeSlot: '10:00 AM', status: 'confirmed' },
    { psychologistId: 'psy-1', date: '2026-12-30', timeSlot: '02:00 PM', status: 'cancelled' },
  ];
  assert.equal(
    isSlotAlreadyBooked({
      psychologistId: 'psy-1',
      date: '2026-12-30',
      timeSlot: '10:00 AM',
      existingBookings: existing,
    }),
    true,
  );
  assert.equal(
    isSlotAlreadyBooked({
      psychologistId: 'psy-1',
      date: '2026-12-30',
      timeSlot: '02:00 PM',
      existingBookings: existing,
    }),
    false,
  );
});

test('formatCurrency and calculateAppointmentFee return expected strings', () => {
  assert.equal(calculateAppointmentFee('PKR', 4500, 35), 4500);
  assert.equal(calculateAppointmentFee('USD', 4500, 35), 35);
  assert.equal(formatCurrency(4500, 'PKR'), 'PKR 4,500');
  assert.equal(formatCurrency(35, 'USD'), 'USD $35');
});
