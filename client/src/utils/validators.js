import {
  MAX_GLUCOSE_VALUE,
  MIN_GLUCOSE_VALUE,
  READING_SLOTS,
} from './constants';
import { getLocalTodayString } from './dateUtils';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function validateRegisterForm({ name, email, password, confirmPassword }) {
  const errors = {};

  if (!name || !name.trim()) {
    errors.name = 'Full name is required.';
  } else if (name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  if (!email || !email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters long.';
  } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/.test(password)) {
    errors.password =
      'Password must contain at least one uppercase letter, one lowercase letter, and one number.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateLoginForm({ email, password }) {
  const errors = {};

  if (!email || !email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

export function validateProfileForm({ name, email }) {
  const errors = {};

  if (!name || !name.trim()) {
    errors.name = 'Full name is required.';
  } else if (name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }

  if (!email || !email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  return errors;
}

export function validateChangePasswordForm({
  currentPassword,
  newPassword,
  confirmPassword,
}) {
  const errors = {};

  if (!currentPassword) {
    errors.currentPassword = 'Current password is required.';
  }

  if (!newPassword) {
    errors.newPassword = 'New password is required.';
  } else if (newPassword.length < 8) {
    errors.newPassword = 'Password must be at least 8 characters long.';
  } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/.test(newPassword)) {
    errors.newPassword =
      'Password must contain at least one uppercase letter, one lowercase letter, and one number.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your new password.';
  } else if (newPassword !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

export function validateGlucoseReadingForm({ date, slot, value }) {
  const errors = {};

  if (!date || !DATE_REGEX.test(date)) {
    errors.date = 'Please select a valid date.';
  } else if (date > getLocalTodayString()) {
    errors.date = 'Date cannot be in the future.';
  }

  if (!slot || !READING_SLOTS.includes(slot)) {
    errors.slot = 'Please select a valid reading slot.';
  }

  const rawValue = value === undefined || value === null ? '' : String(value).trim();

  if (rawValue === '') {
    errors.value = 'Please enter a glucose value.';
  } else {
    const num = Number(rawValue);
    if (
      !Number.isFinite(num) ||
      !Number.isInteger(num) ||
      num < MIN_GLUCOSE_VALUE ||
      num > MAX_GLUCOSE_VALUE
    ) {
      errors.value = 'Value must be between 40 and 600 mg/dl.';
    }
  }

  return errors;
}
