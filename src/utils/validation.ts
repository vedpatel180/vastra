import type { Address } from '../types';

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidIndianPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  const trimmed = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(trimmed);
}

export function isValidOtp(otp: string): boolean {
  return /^\d{4,6}$/.test(otp.trim());
}

export function isValidPincode(pin: string): boolean {
  return /^[1-9]\d{5}$/.test(pin.trim());
}

export function isValidCardNumber(cardNumber: string): boolean {
  const digits = cardNumber.replace(/\D/g, '');
  return digits.length >= 13 && digits.length <= 19;
}

export function isValidUpiId(upi: string): boolean {
  return /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(upi.trim());
}

export function validateAddress(addr: Address): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!addr.fullName.trim() || addr.fullName.trim().length < 2) {
    errors.fullName = 'Please enter a recipient name.';
  }
  if (!isValidIndianPhone(addr.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (!addr.line1.trim() || addr.line1.trim().length < 5) {
    errors.line1 = 'Enter street address, flat, or landmark.';
  }
  if (!addr.city.trim()) {
    errors.city = 'City is required.';
  }
  if (!addr.state.trim()) {
    errors.state = 'State is required.';
  }
  if (!isValidPincode(addr.pincode)) {
    errors.pincode = 'Enter a valid 6-digit pincode.';
  }
  return errors;
}
