import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidEmail, validatePassword } from '../lib/validation';

test('validates email addresses', () => {
  assert.equal(isValidEmail('user@example.com'), true);
  assert.equal(isValidEmail(' user@example.com '), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail('user@'), false);
});

test('validates password strength', () => {
  assert.equal(validatePassword('Short1!'), 'Password must be at least 8 characters long.');
  assert.equal(validatePassword('simplepassword'), 'Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.');
  assert.equal(validatePassword('StrongPass1!'), null);
});
