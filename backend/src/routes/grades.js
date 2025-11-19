const express = require('express');
const { Grade, Paper, User } = require('../models');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// Get grades for a paper
router.get('/paper/:paperId', authenticate, async (req, res) => {
  try {
    const grades = await Grade.findAll({
      where: { paperId: req.params.paperId },
      include: [
        { model: User, as: 'penguji', attributes: ['id', 'name'] }
      ]
    });
    
    res.json({ grades });
  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).json({ error: 'Gagal mengambil nilai' });
  }
});

// Get papers to grade (for penguji)
router.get('/to-grade', authenticate, authorize('penguji'), async (req, res) => {
  try {
    // Get approved papers that haven't been graded by this penguji
    const gradedPaperIds = await Grade.findAll({
      where: { pengujiId: req.user.id },
      attributes: ['paperId']
    }).then(grades => grades.map(g => g.paperId));
    
    const papers = await Paper.findAll({
      where: {
        status: 'approved',
        id: { [require('sequelize').Op.notIn]: gradedPaperIds }
      },
      include: [
        { model: User, as: 'siswa', attributes: ['id', 'name', 'nosis'] },
        { model: require('../models').Assignment, as: 'assignment', attributes: ['id', 'title', 'subject'] }
      ]
    });
    
    res.json({ papers });
  } catch (error) {
    console.error('Get papers to grade error:', error);
    res.status(500).json({ error: 'Gagal mengambil daftar paper' });
  }
});

// Submit grade
router.post('/', authenticate, authorize('penguji'), async (req, res) => {
  try {
    const { paperId, rubricScores, feedback } = req.body;
    
    // Check if paper exists and is approved
    const paper = await Paper.findByPk(paperId);
    if (!paper) {
      return res.status(404).json({ error: 'Paper tidak ditemukan' });
    }
    
    if (paper.status !== 'approved') {
      return res.status(400).json({ error: 'Paper belum disetujui pembimbing' });
    }
    
    // Check if already graded by this penguji
    const existingGrade = await Grade.findOne({
      where: { paperId, pengujiId: req.user.id }
    });
    
    if (existingGrade) {
      return res.status(400).json({ error: 'Anda sudah menilai paper ini' });
    }
    
    // Calculate total score
    const maxScores = { content: 40, structure: 30, language: 20, format: 10 };
    const totalScore = Object.keys(rubricScores).reduce((sum, key) => {
      return sum + (rubricScores[key] || 0);
    }, 0);
    
    const grade = await Grade.create({
      paperId,
      pengujiId: req.user.id,
      rubricScores,
      maxScores,
      totalScore,
      feedback,
      gradedAt: new Date()
    });
    
    // Check if all penguji have graded (assuming 2 penguji)
    const totalGrades = await Grade.count({ where: { paperId } });
    if (totalGrades >= 2) {
      await paper.update({ status: 'graded' });
    }
    
    res.status(201).json({
      message: 'Nilai berhasil disimpan',
      grade
    });
  } catch (error) {
    console.error('Submit grade error:', error);
    res.status(500).json({ error: 'Gagal menyimpan nilai' });
  }
});

// Update grade
router.put('/:id', authenticate, authorize('penguji'), async (req, res) => {
  try {
    const grade = await Grade.findByPk(req.params.id);
    
    if (!grade) {
      return res.status(404).json({ error: 'Nilai tidak ditemukan' });
    }
    
    if (grade.pengujiId !== req.user.id) {
      return res.status(403).json({ error: 'Anda tidak bisa mengedit nilai ini' });
    }
    
    const { rubricScores, feedback } = req.body;
    
    const totalScore = Object.keys(rubricScores).reduce((sum, key) => {
      return sum + (rubricScores[key] || 0);
    }, 0);
    
    await grade.update({
      rubricScores,
      totalScore,
      feedback,
      gradedAt: new Date()
    });
    
    res.json({
      message: 'Nilai berhasil diupdate',
      grade
    });
  } catch (error) {
    console.error('Update grade error:', error);
    res.status(500).json({ error: 'Gagal mengupdate nilai' });
  }
});

// Get final grade (average of all penguji)
router.get('/final/:paperId', authenticate, async (req, res) => {
  try {
    const grades = await Grade.findAll({
      where: { paperId: req.params.paperId },
      include: [
        { model: User, as: 'penguji', attributes: ['id', 'name'] }
      ]
    });
    
    if (grades.length === 0) {
      return res.json({ finalGrade: null, grades: [] });
    }
    
    const totalScore = grades.reduce((sum, g) => sum + parseFloat(g.totalScore), 0);
    const averageScore = totalScore / grades.length;
    
    res.json({
      finalGrade: averageScore.toFixed(2),
      grades
    });
  } catch (error) {
    console.error('Get final grade error:', error);
    res.status(500).json({ error: 'Gagal mengambil nilai akhir' });
  }
});

module.exports = router;
