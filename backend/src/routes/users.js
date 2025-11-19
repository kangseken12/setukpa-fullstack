const express = require('express');
const { User, Angkatan } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// Get all users (admin/superadmin only)
router.get('/', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const { role, angkatanId, search, page = 1, limit = 20 } = req.query;
    
    const where = {};
    if (role) where.role = role;
    if (angkatanId) where.angkatanId = angkatanId;
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
        { nosis: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    const offset = (page - 1) * limit;
    
    const { count, rows } = await User.findAndCountAll({
      where,
      include: [
        { model: Angkatan, as: 'angkatan', attributes: ['id', 'name', 'year'] },
        { model: User, as: 'pembimbing', attributes: ['id', 'name'] }
      ],
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    
    res.json({
      users: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / limit)
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Gagal mengambil data users' });
  }
});

// Get user by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      include: [
        { model: Angkatan, as: 'angkatan' },
        { model: User, as: 'pembimbing', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'siswaBimbingan', attributes: ['id', 'name', 'nosis'] }
      ],
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }
    
    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Gagal mengambil data user' });
  }
});

// Create user (admin/superadmin only)
router.post('/', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const { nosis, name, email, password, role, angkatanId, pembimbingId } = req.body;
    
    // Check existing
    const existing = await User.findOne({ 
      where: { [Op.or]: [{ email }, ...(nosis ? [{ nosis }] : [])] }
    });
    
    if (existing) {
      return res.status(400).json({ error: 'Email atau NOSIS sudah terdaftar' });
    }
    
    const user = await User.create({
      nosis,
      name,
      email,
      password: password || 'setukpa123', // default password
      role,
      angkatanId,
      pembimbingId
    });
    
    res.status(201).json({
      message: 'User berhasil dibuat',
      user: user.toSafeObject()
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Gagal membuat user' });
  }
});

// Update user
router.put('/:id', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }
    
    const { name, email, role, angkatanId, pembimbingId, isActive } = req.body;
    
    await user.update({
      name: name || user.name,
      email: email || user.email,
      role: role || user.role,
      angkatanId: angkatanId !== undefined ? angkatanId : user.angkatanId,
      pembimbingId: pembimbingId !== undefined ? pembimbingId : user.pembimbingId,
      isActive: isActive !== undefined ? isActive : user.isActive
    });
    
    res.json({
      message: 'User berhasil diupdate',
      user: user.toSafeObject()
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Gagal mengupdate user' });
  }
});

// Delete user
router.delete('/:id', authenticate, authorize('superadmin'), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User tidak ditemukan' });
    }
    
    await user.destroy();
    
    res.json({ message: 'User berhasil dihapus' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Gagal menghapus user' });
  }
});

// Get pembimbing list (for assignment)
router.get('/role/pembimbing', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const pembimbing = await User.findAll({
      where: { role: 'pembimbing', isActive: true },
      attributes: ['id', 'name', 'email'],
      include: [
        { model: User, as: 'siswaBimbingan', attributes: ['id'] }
      ]
    });
    
    res.json({ pembimbing });
  } catch (error) {
    console.error('Get pembimbing error:', error);
    res.status(500).json({ error: 'Gagal mengambil data pembimbing' });
  }
});

// Get penguji list
router.get('/role/penguji', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const penguji = await User.findAll({
      where: { role: 'penguji', isActive: true },
      attributes: ['id', 'name', 'email']
    });
    
    res.json({ penguji });
  } catch (error) {
    console.error('Get penguji error:', error);
    res.status(500).json({ error: 'Gagal mengambil data penguji' });
  }
});

module.exports = router;
