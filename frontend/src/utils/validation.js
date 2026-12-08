const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;

export const isValidEmail = (email) => EMAIL_REGEX.test(String(email || '').trim());

export const isValidPhone = (phone) => PHONE_REGEX.test(String(phone || '').trim());

export const validateAuthForm = ({ mode, name, email, phone, password, confirmPassword }) => {
  const errors = {};

  if (mode === 'register') {
    const trimmedName = String(name || '').trim();
    if (!trimmedName) {
      errors.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    }

    const trimmedPhone = String(phone || '').trim();
    if (!trimmedPhone) {
      errors.phone = '10-digit phone number is required.';
    } else if (!isValidPhone(trimmedPhone)) {
      errors.phone = 'Enter a valid 10-digit phone number.';
    }
  }

  const trimmedEmail = String(email || '').trim();
  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(trimmedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (mode === 'register') {
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};
