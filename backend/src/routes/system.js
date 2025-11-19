const express = require('express');
const { Angkatan, User, Assignment, Paper, Template } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');
const { Op } = require('sequelize');

const router = express.Router();

// ==================== ANGKATAN ====================

// Get all angkatan
router.get('/angkatan', authenticate, async (req, res) => {
  try {
    const angkatan = await Angkatan.findAll({
      order: [['year', 'DESC'], ['startDate', 'DESC']]
    });
    
    res.json({ angkatan });
  } catch (error) {
    console.error('Get angkatan error:', error);
    res.status(500).json({ error: 'Gagal mengambil data angkatan' });
  }
});

// Get active angkatan
router.get('/angkatan/active', authenticate, async (req, res) => {
  try {
    const angkatan = await Angkatan.findOne({
      where: { status: 'active' }
    });
    
    res.json({ angkatan });
  } catch (error) {
    console.error('Get active angkatan error:', error);
    res.status(500).json({ error: 'Gagal mengambil angkatan aktif' });
  }
});

// Create angkatan
router.post('/angkatan', authenticate, authorize('superadmin'), async (req, res) => {
  try {
    const { name, year, startDate, endDate } = req.body;
    
    const angkatan = await Angkatan.create({
      name,
      year,
      startDate,
      endDate,
      status: 'active'
    });
    
    res.status(201).json({
      message: 'Angkatan berhasil dibuat',
      angkatan
    });
  } catch (error) {
    console.error('Create angkatan error:', error);
    res.status(500).json({ error: 'Gagal membuat angkatan' });
  }
});

// Update angkatan
router.put('/angkatan/:id', authenticate, authorize('superadmin'), async (req, res) => {
  try {
    const angkatan = await Angkatan.findByPk(req.params.id);
    
    if (!angkatan) {
      return res.status(404).json({ error: 'Angkatan tidak ditemukan' });
    }
    
    await angkatan.update(req.body);
    
    res.json({
      message: 'Angkatan berhasil diupdate',
      angkatan
    });
  } catch (error) {
    console.error('Update angkatan error:', error);
    res.status(500).json({ error: 'Gagal mengupdate angkatan' });
  }
});

// Archive angkatan
router.post('/angkatan/:id/archive', authenticate, authorize('superadmin'), async (req, res) => {
  try {
    const angkatan = await Angkatan.findByPk(req.params.id);
    
    if (!angkatan) {
      return res.status(404).json({ error: 'Angkatan tidak ditemukan' });
    }
    
    await angkatan.update({ 
      status: 'archived',
      endDate: new Date()
    });
    
    res.json({
      message: 'Angkatan berhasil diarsipkan',
      angkatan
    });
  } catch (error) {
    console.error('Archive angkatan error:', error);
    res.status(500).json({ error: 'Gagal mengarsipkan angkatan' });
  }
});

// ==================== DASHBOARD STATS ====================

// Get dashboard statistics
router.get('/stats', authenticate, async (req, res) => {
  try {
    const { angkatanId } = req.query;
    
    const stats = {};
    
    // Total counts
    const userWhere = angkatanId ? { angkatanId } : {};
    
    stats.totalSiswa = await User.count({ 
      where: { ...userWhere, role: 'siswa', isActive: true } 
    });
    
    stats.totalPembimbing = await User.count({ 
      where: { role: 'pembimbing', isActive: true } 
    });
    
    stats.totalPenguji = await User.count({ 
      where: { role: 'penguji', isActive: true } 
    });
    
    const assignmentWhere = angkatanId ? { angkatanId } : {};
    
    stats.totalAssignments = await Assignment.count({ 
      where: { ...assignmentWhere, status: { [Op.ne]: 'archived' } } 
    });
    
    stats.activeAssignments = await Assignment.count({ 
      where: { ...assignmentWhere, status: 'active' } 
    });
    
    // Paper statistics
    const paperStats = await Paper.findAll({
      attributes: [
        'status',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['status']
    });
    
    stats.papersByStatus = paperStats.reduce((acc, p) => {
      acc[p.status] = parseInt(p.dataValues.count);
      return acc;
    }, {});
    
    // Templates count
    stats.totalTemplates = await Template.count({ where: { isActive: true } });
    
    res.json({ stats });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Gagal mengambil statistik' });
  }
});

// Get pembimbing workload
router.get('/pembimbing-workload', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const pembimbing = await User.findAll({
      where: { role: 'pembimbing', isActive: true },
      attributes: ['id', 'name', 'email'],
      include: [
        { 
          model: User, 
          as: 'siswaBimbingan', 
          attributes: ['id'],
          where: { isActive: true },
          required: false
        }
      ]
    });
    
    const workload = pembimbing.map(p => ({
      id: p.id,
      name: p.name,
      email: p.email,
      totalSiswa: p.siswaBimbingan?.length || 0
    }));
    
    res.json({ workload });
  } catch (error) {
    console.error('Get workload error:', error);
    res.status(500).json({ error: 'Gagal mengambil data workload' });
  }
});

// ==================== SYSTEM SETTINGS ====================

// Get system status (is open for submission)
router.get('/status', authenticate, async (req, res) => {
  try {
    // You can expand this with actual system settings from a settings table
    res.json({
      isSystemOpen: true,
      violationThreshold: 5,
      maintenanceMode: false
    });
  } catch (error) {
    console.error('Get status error:', error);
    res.status(500).json({ error: 'Gagal mengambil status sistem' });
  }
});

module.exports = router;
