const { promisify } = require('node:util');
const { randomBytes, scrypt: scryptCallback } = require('node:crypto');
const express = require('express');
const User = require('../models/User');

const router = express.Router();
const scrypt = promisify(scryptCallback);

router.post('/', async (req, res) => {
  const { name, email, password } = req.body || {};
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (
    !normalizedName ||
    normalizedName.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    typeof password !== 'string' ||
    password.length < 8
  ) {
    return res.status(400).json({
      message: 'Provide a name, valid email, and password with at least 8 characters.',
    });
  }

  const salt = randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, 64);
  const passwordHash = `scrypt:${salt}:${derivedKey.toString('hex')}`;

  try {
    await User.create({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    throw error;
  }

  return res.status(201).json({ message: 'Registration successful.' });
});

module.exports = router;
