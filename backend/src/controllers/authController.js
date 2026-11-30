import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function createToken(userId) {
  return jwt.sign({ sub: userId.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function authResponse(user) {
  return { token: createToken(user._id), user: { id: user._id, name: user.name, email: user.email } };
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim() || typeof password !== 'string') return res.status(400).json({ message: 'Name, email, and password are required' });
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) return res.status(400).json({ message: 'Password must be at least 8 characters and no more than 72 bytes' });
  if (email.length > 255) return res.status(400).json({ message: 'Email address is too long' });
  const user = await User.create({ name: name.trim(), email: email.trim(), password });
  res.status(201).json(authResponse(user));
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) return res.status(400).json({ message: 'Email and password are required' });
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Email or password is incorrect' });
  res.json(authResponse(user));
}

export async function getProfile(req, res) {
  res.json({ user: req.user });
}

export async function updateProfile(req, res) {
  const updates = {};
  if ('name' in req.body) {
    if (typeof req.body.name !== 'string' || !req.body.name.trim()) return res.status(400).json({ message: 'Name cannot be empty' });
    updates.name = req.body.name.trim();
  }
  if ('email' in req.body) {
    if (typeof req.body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email.trim())) return res.status(400).json({ message: 'Enter a valid email address' });
    updates.email = req.body.email.trim().toLowerCase();
  }
  if (req.body.password) {
    if (typeof req.body.password !== 'string' || req.body.password.length < 8 || Buffer.byteLength(req.body.password, 'utf8') > 72) return res.status(400).json({ message: 'Password must be at least 8 characters and no more than 72 bytes' });
    if (!req.body.currentPassword) return res.status(400).json({ message: 'Current password is required to set a new password' });
    const account = await User.findById(req.user.id).select('+password');
    if (!account || !(await account.comparePassword(req.body.currentPassword))) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }
    updates.password = req.body.password;
  }
  const user = await User.findById(req.user.id);
  Object.assign(user, updates);
  await user.save();
  res.json({ user: { id: user._id, name: user.name, email: user.email } });
}
