const express = require('express');
const { Template, User, Angkatan } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all templates
router.get('/', authenticate, async (req, res) => {
  try {
    const { angkatanId } = req.query;
    
    const where = { isActive: true };
    if (angkatanId) where.angkatanId = angkatanId;
    
    const templates = await Template.findAll({
      where,
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name'] },
        { model: Angkatan, as: 'angkatan', attributes: ['id', 'name', 'year'] }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    res.json({ templates });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({ error: 'Gagal mengambil data templates' });
  }
});

// Get template by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const template = await Template.findByPk(req.params.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name'] },
        { model: Angkatan, as: 'angkatan', attributes: ['id', 'name', 'year'] }
      ]
    });
    
    if (!template) {
      return res.status(404).json({ error: 'Template tidak ditemukan' });
    }
    
    res.json({ template });
  } catch (error) {
    console.error('Get template error:', error);
    res.status(500).json({ error: 'Gagal mengambil data template' });
  }
});

// Create template (superadmin only)
router.post('/', authenticate, authorize('superadmin'), async (req, res) => {
  try {
    const { name, description, settings, pages, angkatanId } = req.body;
    
    const template = await Template.create({
      name,
      description,
      settings,
      pages,
      angkatanId,
      createdBy: req.user.id
    });
    
    res.status(201).json({
      message: 'Template berhasil dibuat',
      template
    });
  } catch (error) {
    console.error('Create template error:', error);
    res.status(500).json({ error: 'Gagal membuat template' });
  }
});

// Update template
router.put('/:id', authenticate, authorize('superadmin'), async (req, res) => {
  try {
    const template = await Template.findByPk(req.params.id);
    
    if (!template) {
      return res.status(404).json({ error: 'Template tidak ditemukan' });
    }
    
    const { name, description, settings, pages, angkatanId, isActive } = req.body;
    
    await template.update({
      name: name || template.name,
      description: description !== undefined ? description : template.description,
      settings: settings || template.settings,
      pages: pages || template.pages,
      angkatanId: angkatanId !== undefined ? angkatanId : template.angkatanId,
      isActive: isActive !== undefined ? isActive : template.isActive
    });
    
    res.json({
      message: 'Template berhasil diupdate',
      template
    });
  } catch (error) {
    console.error('Update template error:', error);
    res.status(500).json({ error: 'Gagal mengupdate template' });
  }
});

// Delete template
router.delete('/:id', authenticate, authorize('superadmin'), async (req, res) => {
  try {
    const template = await Template.findByPk(req.params.id);
    
    if (!template) {
      return res.status(404).json({ error: 'Template tidak ditemukan' });
    }
    
    // Soft delete
    await template.update({ isActive: false });
    
    res.json({ message: 'Template berhasil dihapus' });
  } catch (error) {
    console.error('Delete template error:', error);
    res.status(500).json({ error: 'Gagal menghapus template' });
  }
});

// Duplicate template
router.post('/:id/duplicate', authenticate, authorize('superadmin'), async (req, res) => {
  try {
    const original = await Template.findByPk(req.params.id);
    
    if (!original) {
      return res.status(404).json({ error: 'Template tidak ditemukan' });
    }
    
    const duplicate = await Template.create({
      name: `${original.name} (Copy)`,
      description: original.description,
      settings: original.settings,
      pages: original.pages,
      angkatanId: original.angkatanId,
      createdBy: req.user.id
    });
    
    res.status(201).json({
      message: 'Template berhasil diduplikasi',
      template: duplicate
    });
  } catch (error) {
    console.error('Duplicate template error:', error);
    res.status(500).json({ error: 'Gagal menduplikasi template' });
  }
});

module.exports = router;
