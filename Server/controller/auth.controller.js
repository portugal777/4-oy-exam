const fm = require('../fs/file-manager');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const jwt = require('jsonwebtoken');

const USERS_FILE = 'user.json';
const JWT_SECRET = process.env.JWT_SECRET || 'please_change_this_secret';

async function register(req, res) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'username, email, password are required' });
    }

    const users = await fm.read_file(USERS_FILE);
    if (users.find(u => u.email === email)) {
      return res.status(409).json({ message: 'Email already exists' });
    }
    if (users.find(u => u.username === username)) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    const hash = await bcrypt.hash(password, 12);
    const newUser = {
      id: uuidv4(),
      username,
      email,
      role: 'user',
      password: hash,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    await fm.write_file(USERS_FILE, users);

    res.status(201).json({ message: 'Registered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email, password are required' });

    const users = await fm.read_file(USERS_FILE);
    const user = users.find(u => u.email === email);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Password is incorrect' });

    const payload = { id: user.id, email: user.email, role: user.role, username: user.username };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

    res.json({ message: 'Login successful', token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { register, login };