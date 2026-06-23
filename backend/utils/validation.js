const validator = require('validator');

const validateEmail = (email) => {
  if (!email || !validator.isEmail(email)) {
    throw new Error('Invalid email address');
  }
  return validator.normalizeEmail(email);
};

const validatePassword = (password) => {
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }
  if (password.length > 128) {
    throw new Error('Password too long');
  }
  return password;
};

const validatePhone = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length !== 10) {
    throw new Error('Phone number must be 10 digits');
  }
  return cleaned;
};

const sanitizeString = (str, maxLength = 255) => {
  if (!str) return '';
  return validator.escape(str.trim()).substring(0, maxLength);
};

const validateObjectId = (id) => {
  if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
    throw new Error('Invalid ID format');
  }
  return id;
};

const validateRequired = (fields, data) => {
  const missing = fields.filter(f => !data[f]);
  if (missing.length > 0) {
    throw new Error(`Missing required fields: ${missing.join(', ')}`);
  }
};

module.exports = {
  validateEmail,
  validatePassword,
  validatePhone,
  sanitizeString,
  validateObjectId,
  validateRequired,
};
