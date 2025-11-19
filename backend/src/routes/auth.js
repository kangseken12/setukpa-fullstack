const express = require('express');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { nosis, name, email, password, role } = req.body;
    
    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email sudah terdaftar' });
    }
    
    // Check if nosis already exists (for siswa)
    if (nosis) {
      const existingNosis = await User.findOne({ where: { nosis } });
      if (existingNosis) {
        return res.status(400).json({ error: 'NOSIS sudah terdaftar' });
      }
    }
    
    const user = await User.create({
      nosis,
      name,
      email,
      password,
      role: role || 'siswa'
    });
    
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    
    res.status(201).json({
      message: 'Registrasi berhasil',
      token,
      user: user.toSafeObject()
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Gagal melakukan registrasi' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      return res.status(401).json({ error: 'Email atau password salah' });
    }
    
    if (!user.isActive) {
      return res.status(401).json({ error: 'Akun tidak aktif' });
    }
    
    const isValidPassword = await user.checkPassword(password);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Email atau password salah' });
    }
    
    // Update last login
    await user.update({ lastLogin: new Date() });
    
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    
    res.json({
      message: 'Login berhasil',
      token,
      user: user.toSafeObject()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Gagal melakukan login' });
  }
});

// Get current user
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [
        { model: User, as: 'pembimbing', attributes: ['id', 'name', 'email'] }
      ]
    });
    
    res.json({ user: user.toSafeObject() });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ error: 'Gagal mengambil data user' });
  }
});

// Change password
router.put('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    const user = await User.findByPk(req.user.id);
    
    const isValidPassword = await user.checkPassword(currentPassword);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Password lama salah' });
    }
    
    await user.update({ password: newPassword });
    
    res.json({ message: 'Password berhasil diubah' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Gagal mengubah password' });
  }
});

module.exports = router;
