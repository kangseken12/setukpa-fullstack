const express = require('express');
const { Comment, Paper, User } = require('../models');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get comments for a paper
router.get('/paper/:paperId', authenticate, async (req, res) => {
  try {
    const comments = await Comment.findAll({
      where: { paperId: req.params.paperId },
      include: [
        { model: User, as: 'author', attributes: ['id', 'name', 'role'] }
      ],
      order: [['createdAt', 'ASC']]
    });
    
    res.json({ comments });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Gagal mengambil komentar' });
  }
});

// Add comment
router.post('/', authenticate, async (req, res) => {
  try {
    const { paperId, sectionId, text, type } = req.body;
    
    // Verify paper exists
    const paper = await Paper.findByPk(paperId);
    if (!paper) {
      return res.status(404).json({ error: 'Paper tidak ditemukan' });
    }
    
    const comment = await Comment.create({
      paperId,
      authorId: req.user.id,
      sectionId,
      text,
      type: type || 'comment'
    });
    
    // Fetch with author info
    const commentWithAuthor = await Comment.findByPk(comment.id, {
      include: [
        { model: User, as: 'author', attributes: ['id', 'name', 'role'] }
      ]
    });
    
    res.status(201).json({
      message: 'Komentar berhasil ditambahkan',
      comment: commentWithAuthor
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ error: 'Gagal menambahkan komentar' });
  }
});

// Update comment
router.put('/:id', authenticate, async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    
    if (!comment) {
      return res.status(404).json({ error: 'Komentar tidak ditemukan' });
    }
    
    // Only author can edit
    if (comment.authorId !== req.user.id) {
      return res.status(403).json({ error: 'Anda tidak bisa mengedit komentar ini' });
    }
    
    const { text, isResolved } = req.body;
    
    await comment.update({
      text: text || comment.text,
      isResolved: isResolved !== undefined ? isResolved : comment.isResolved
    });
    
    res.json({
      message: 'Komentar berhasil diupdate',
      comment
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({ error: 'Gagal mengupdate komentar' });
  }
});

// Resolve comment
router.post('/:id/resolve', authenticate, async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    
    if (!comment) {
      return res.status(404).json({ error: 'Komentar tidak ditemukan' });
    }
    
    await comment.update({ isResolved: true });
    
    res.json({
      message: 'Komentar ditandai selesai',
      comment
    });
  } catch (error) {
    console.error('Resolve comment error:', error);
    res.status(500).json({ error: 'Gagal menyelesaikan komentar' });
  }
});

// Delete comment
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id);
    
    if (!comment) {
      return res.status(404).json({ error: 'Komentar tidak ditemukan' });
    }
    
    // Only author or admin can delete
    if (comment.authorId !== req.user.id && !['admin', 'superadmin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Anda tidak bisa menghapus komentar ini' });
    }
    
    await comment.destroy();
    
    res.json({ message: 'Komentar berhasil dihapus' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ error: 'Gagal menghapus komentar' });
  }
});

module.exports = router;
