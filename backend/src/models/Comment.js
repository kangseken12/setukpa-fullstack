const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');

const Comment = sequelize.define('Comment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  paperId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  authorId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  sectionId: {
    type: DataTypes.STRING(100),
    allowNull: true // null means general comment
  },
  text: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  type: {
    type: DataTypes.ENUM('comment', 'revision', 'approval', 'rejection'),
    defaultValue: 'comment'
  },
  isResolved: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'comments',
  timestamps: true
});

module.exports = Comment;
