const express = require('express');
const { Assignment, Template, User, Angkatan, Paper } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get all assignments
router.get('/', authenticate, async (req, res) => {
  try {
    const { angkatanId, status } = req.query;
    
    const where = {};
    if (angkatanId) where.angkatanId = angkatanId;
    if (status) where.status = status;
    
    // If siswa, only show active assignments for their angkatan
    if (req.user.role === 'siswa') {
      where.angkatanId = req.user.angkatanId;
      where.status = { [require('sequelize').Op.in]: ['active', 'closed'] };
    }
    
    const assignments = await Assignment.findAll({
      where,
      include: [
        { model: Template, as: 'template', attributes: ['id', 'name'] },
        { model: Angkatan, as: 'angkatan', attributes: ['id', 'name', 'year'] },
        { model: User, as: 'creator', attributes: ['id', 'name'] }
      ],
      order: [['deadline', 'ASC']]
    });
    
    // For siswa, include their paper status
    if (req.user.role === 'siswa') {
      const papers = await Paper.findAll({
        where: { siswaId: req.user.id },
        attributes: ['id', 'assignmentId', 'status', 'wordCount', 'submittedAt']
      });
      
      const assignmentsWithStatus = assignments.map(a => {
        const paper = papers.find(p => p.assignmentId === a.id);
        return {
          ...a.toJSON(),
          paper: paper || null
        };
      });
      
      return res.json({ assignments: assignmentsWithStatus });
    }
    
    res.json({ assignments });
  } catch (error) {
    console.error('Get assignments error:', error);
    res.status(500).json({ error: 'Gagal mengambil data assignments' });
  }
});

// Get assignment by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const assignment = await Assignment.findByPk(req.params.id, {
      include: [
        { model: Template, as: 'template' },
        { model: Angkatan, as: 'angkatan' },
        { model: User, as: 'creator', attributes: ['id', 'name'] }
      ]
    });
    
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment tidak ditemukan' });
    }
    
    res.json({ assignment });
  } catch (error) {
    console.error('Get assignment error:', error);
    res.status(500).json({ error: 'Gagal mengambil data assignment' });
  }
});

// Create assignment (admin only)
router.post('/', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const { 
      title, 
      subject, 
      description, 
      templateId, 
      angkatanId, 
      deadline, 
      timerDuration,
      chapterSchedules,
      totalWords
    } = req.body;
    
    // Verify template exists
    const template = await Template.findByPk(templateId);
    if (!template) {
      return res.status(400).json({ error: 'Template tidak ditemukan' });
    }
    
    const assignment = await Assignment.create({
      title,
      subject,
      description,
      templateId,
      angkatanId,
      deadline,
      timerDuration: timerDuration || 10800,
      chapterSchedules: chapterSchedules || [],
      totalWords: totalWords || 0,
      createdBy: req.user.id,
      status: 'draft'
    });
    
    res.status(201).json({
      message: 'Assignment berhasil dibuat',
      assignment
    });
  } catch (error) {
    console.error('Create assignment error:', error);
    res.status(500).json({ error: 'Gagal membuat assignment' });
  }
});

// Update assignment
router.put('/:id', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const assignment = await Assignment.findByPk(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment tidak ditemukan' });
    }
    
    const updates = req.body;
    await assignment.update(updates);
    
    res.json({
      message: 'Assignment berhasil diupdate',
      assignment
    });
  } catch (error) {
    console.error('Update assignment error:', error);
    res.status(500).json({ error: 'Gagal mengupdate assignment' });
  }
});

// Update chapter schedules
router.put('/:id/schedules', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const assignment = await Assignment.findByPk(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment tidak ditemukan' });
    }
    
    const { chapterSchedules } = req.body;
    
    await assignment.update({ chapterSchedules });
    
    res.json({
      message: 'Jadwal BAB berhasil diupdate',
      assignment
    });
  } catch (error) {
    console.error('Update schedules error:', error);
    res.status(500).json({ error: 'Gagal mengupdate jadwal' });
  }
});

// Activate assignment
router.post('/:id/activate', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const assignment = await Assignment.findByPk(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment tidak ditemukan' });
    }
    
    await assignment.update({ status: 'active' });
    
    // Create empty papers for all siswa in angkatan
    const siswaList = await User.findAll({
      where: { 
        angkatanId: assignment.angkatanId,
        role: 'siswa',
        isActive: true
      }
    });
    
    const papers = siswaList.map(siswa => ({
      assignmentId: assignment.id,
      siswaId: siswa.id,
      status: 'draft'
    }));
    
    await Paper.bulkCreate(papers, { ignoreDuplicates: true });
    
    res.json({
      message: `Assignment diaktifkan untuk ${siswaList.length} siswa`,
      assignment
    });
  } catch (error) {
    console.error('Activate assignment error:', error);
    res.status(500).json({ error: 'Gagal mengaktifkan assignment' });
  }
});

// Close assignment
router.post('/:id/close', authenticate, authorize('admin', 'superadmin'), async (req, res) => {
  try {
    const assignment = await Assignment.findByPk(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment tidak ditemukan' });
    }
    
    await assignment.update({ status: 'closed' });
    
    res.json({
      message: 'Assignment ditutup',
      assignment
    });
  } catch (error) {
    console.error('Close assignment error:', error);
    res.status(500).json({ error: 'Gagal menutup assignment' });
  }
});

// Delete assignment
router.delete('/:id', authenticate, authorize('superadmin'), async (req, res) => {
  try {
    const assignment = await Assignment.findByPk(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({ error: 'Assignment tidak ditemukan' });
    }
    
    await assignment.update({ status: 'archived' });
    
    res.json({ message: 'Assignment berhasil diarsipkan' });
  } catch (error) {
    console.error('Delete assignment error:', error);
    res.status(500).json({ error: 'Gagal menghapus assignment' });
  }
});

module.exports = router;
