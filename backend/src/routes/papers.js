const express = require('express');
const { Paper, Assignment, User, Comment, Grade, Template } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get papers (filtered by role)
router.get('/', authenticate, async (req, res) => {
  try {
    const { assignmentId, status, pembimbingId } = req.query;
    
    const where = {};
    if (assignmentId) where.assignmentId = assignmentId;
    if (status) where.status = status;
    
    // Filter by role
    if (req.user.role === 'siswa') {
      where.siswaId = req.user.id;
    } else if (req.user.role === 'pembimbing') {
      // Get papers from siswa yang dibimbing
      const siswaIds = await User.findAll({
        where: { pembimbingId: req.user.id },
        attributes: ['id']
      }).then(users => users.map(u => u.id));
      where.siswaId = { [require('sequelize').Op.in]: siswaIds };
    }
    
    const papers = await Paper.findAll({
      where,
      include: [
        { 
          model: User, 
          as: 'siswa', 
          attributes: ['id', 'name', 'nosis'],
          include: [
            { model: User, as: 'pembimbing', attributes: ['id', 'name'] }
          ]
        },
        { 
          model: Assignment, 
          as: 'assignment', 
          attributes: ['id', 'title', 'subject', 'deadline'],
          include: [
            { model: Template, as: 'template', attributes: ['id', 'name'] }
          ]
        }
      ],
      order: [['updatedAt', 'DESC']]
    });
    
    res.json({ papers });
  } catch (error) {
    console.error('Get papers error:', error);
    res.status(500).json({ error: 'Gagal mengambil data papers' });
  }
});

// Get paper by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const paper = await Paper.findByPk(req.params.id, {
      include: [
        { model: User, as: 'siswa', attributes: ['id', 'name', 'nosis', 'pembimbingId'] },
        { 
          model: Assignment, 
          as: 'assignment',
          include: [{ model: Template, as: 'template' }]
        },
        { 
          model: Comment, 
          as: 'comments',
          include: [{ model: User, as: 'author', attributes: ['id', 'name', 'role'] }],
          order: [['createdAt', 'ASC']]
        },
        {
          model: Grade,
          as: 'grades',
          include: [{ model: User, as: 'penguji', attributes: ['id', 'name'] }]
        }
      ]
    });
    
    if (!paper) {
      return res.status(404).json({ error: 'Paper tidak ditemukan' });
    }
    
    // Check access
    if (req.user.role === 'siswa' && paper.siswaId !== req.user.id) {
      return res.status(403).json({ error: 'Akses ditolak' });
    }
    
    res.json({ paper });
  } catch (error) {
    console.error('Get paper error:', error);
    res.status(500).json({ error: 'Gagal mengambil data paper' });
  }
});

// Get paper by assignment (for siswa)
router.get('/assignment/:assignmentId', authenticate, async (req, res) => {
  try {
    let paper = await Paper.findOne({
      where: {
        assignmentId: req.params.assignmentId,
        siswaId: req.user.id
      },
      include: [
        { 
          model: Assignment, 
          as: 'assignment',
          include: [{ model: Template, as: 'template' }]
        },
        { 
          model: Comment, 
          as: 'comments',
          include: [{ model: User, as: 'author', attributes: ['id', 'name', 'role'] }],
          order: [['createdAt', 'ASC']]
        }
      ]
    });
    
    // Create paper if not exists
    if (!paper) {
      paper = await Paper.create({
        assignmentId: req.params.assignmentId,
        siswaId: req.user.id,
        status: 'draft'
      });
      
      paper = await Paper.findByPk(paper.id, {
        include: [
          { 
            model: Assignment, 
            as: 'assignment',
            include: [{ model: Template, as: 'template' }]
          },
          { model: Comment, as: 'comments' }
        ]
      });
    }
    
    res.json({ paper });
  } catch (error) {
    console.error('Get paper by assignment error:', error);
    res.status(500).json({ error: 'Gagal mengambil data paper' });
  }
});

// Save paper (auto-save)
router.put('/:id/save', authenticate, async (req, res) => {
  try {
    const paper = await Paper.findByPk(req.params.id);
    
    if (!paper) {
      return res.status(404).json({ error: 'Paper tidak ditemukan' });
    }
    
    // Check ownership
    if (req.user.role === 'siswa' && paper.siswaId !== req.user.id) {
      return res.status(403).json({ error: 'Akses ditolak' });
    }
    
    const { content, sections, wordCount, timeSpent } = req.body;
    
    await paper.update({
      content,
      sections,
      wordCount,
      timeSpent: timeSpent || paper.timeSpent,
      lastSavedAt: new Date(),
      status: paper.status === 'draft' ? 'in_progress' : paper.status
    });
    
    res.json({
      message: 'Paper berhasil disimpan',
      paper
    });
  } catch (error) {
    console.error('Save paper error:', error);
    res.status(500).json({ error: 'Gagal menyimpan paper' });
  }
});

// Log violation
router.post('/:id/violation', authenticate, async (req, res) => {
  try {
    const paper = await Paper.findByPk(req.params.id);
    
    if (!paper) {
      return res.status(404).json({ error: 'Paper tidak ditemukan' });
    }
    
    const { type, details } = req.body;
    
    const newLog = {
      type,
      details,
      timestamp: new Date().toISOString()
    };
    
    await paper.update({
      violationCount: paper.violationCount + 1,
      violationLogs: [...(paper.violationLogs || []), newLog]
    });
    
    res.json({
      message: 'Violation logged',
      violationCount: paper.violationCount
    });
  } catch (error) {
    console.error('Log violation error:', error);
    res.status(500).json({ error: 'Gagal mencatat pelanggaran' });
  }
});

// Submit paper
router.post('/:id/submit', authenticate, async (req, res) => {
  try {
    const paper = await Paper.findByPk(req.params.id);
    
    if (!paper) {
      return res.status(404).json({ error: 'Paper tidak ditemukan' });
    }
    
    if (paper.siswaId !== req.user.id) {
      return res.status(403).json({ error: 'Akses ditolak' });
    }
    
    await paper.update({
      status: 'submitted',
      submittedAt: new Date()
    });
    
    res.json({
      message: 'Paper berhasil diserahkan untuk review',
      paper
    });
  } catch (error) {
    console.error('Submit paper error:', error);
    res.status(500).json({ error: 'Gagal menyerahkan paper' });
  }
});

// Approve paper (pembimbing)
router.post('/:id/approve', authenticate, authorize('pembimbing'), async (req, res) => {
  try {
    const paper = await Paper.findByPk(req.params.id, {
      include: [{ model: User, as: 'siswa' }]
    });
    
    if (!paper) {
      return res.status(404).json({ error: 'Paper tidak ditemukan' });
    }
    
    // Check if this pembimbing is assigned to the siswa
    if (paper.siswa.pembimbingId !== req.user.id) {
      return res.status(403).json({ error: 'Anda bukan pembimbing siswa ini' });
    }
    
    await paper.update({ status: 'approved' });
    
    res.json({
      message: 'Paper disetujui dan siap untuk penilaian',
      paper
    });
  } catch (error) {
    console.error('Approve paper error:', error);
    res.status(500).json({ error: 'Gagal menyetujui paper' });
  }
});

// Request revision (pembimbing)
router.post('/:id/revision', authenticate, authorize('pembimbing'), async (req, res) => {
  try {
    const paper = await Paper.findByPk(req.params.id);
    
    if (!paper) {
      return res.status(404).json({ error: 'Paper tidak ditemukan' });
    }
    
    await paper.update({ status: 'revision_needed' });
    
    // Add revision comment
    if (req.body.comment) {
      await Comment.create({
        paperId: paper.id,
        authorId: req.user.id,
        text: req.body.comment,
        type: 'revision'
      });
    }
    
    res.json({
      message: 'Permintaan revisi dikirim',
      paper
    });
  } catch (error) {
    console.error('Request revision error:', error);
    res.status(500).json({ error: 'Gagal meminta revisi' });
  }
});

module.exports = router;
