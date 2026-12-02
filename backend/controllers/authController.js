const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getJwtSecret } = require('../config/auth');

function createToken(user) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = { sub: user.id, userId: user.id, role: user.role };

  return jwt.sign(payload, getJwtSecret(), {
    algorithm: header.alg,
    expiresIn: '1h',
    header,
  });
}

function setAuthCookie(res, user) {
  const token = createToken(user);
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 1000,
  });
  return token;
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

async function register(req, res) {
  getJwtSecret();
  const { name, email, password } = req.body || {};
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (
    !normalizedName ||
    normalizedName.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    typeof password !== 'string' ||
    password.length < 8 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return res.status(400).json({
      message: 'Provide a name, valid email, and password between 8 characters and 72 UTF-8 bytes.',
    });
  }

  let user;
  try {
    user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    throw error;
  }

  const token = setAuthCookie(res, user);
  return res.status(201).json({
    message: 'Registration successful.',
    token,
    user: publicUser(user),
  });
}

async function login(req, res) {
  getJwtSecret();
  const { email, password } = req.body || {};
  if (
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== 'string' ||
    password.length > 128
  ) {
    return res.status(400).json({ message: 'Provide a valid email and password.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password +passwordHash');
  if (!user || !(await user.verifyPassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }

  if (
    !user.password &&
    user.passwordHash &&
    Buffer.byteLength(password, 'utf8') <= 72
  ) {
    user.password = password;
    user.passwordHash = undefined;
    await user.save();
  }

  const token = setAuthCookie(res, user);
  return res.json({
    message: 'Login successful.',
    token,
    user: publicUser(user),
  });
}

async function currentUser(req, res) {
  const user = await User.findById(req.user.userId).select('name email role');
  if (!user) {
    return res.status(401).json({ message: 'User account no longer exists.' });
  }

  return res.json({ user: publicUser(user) });
}

function logout(req, res) {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  return res.json({ message: 'Logged out successfully.' });
}

module.exports = { createToken, currentUser, login, logout, register };
