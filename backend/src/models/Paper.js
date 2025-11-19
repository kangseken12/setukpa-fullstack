const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');

const Paper = sequelize.define('Paper', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  assignmentId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  siswaId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  sections: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: []
  },
  wordCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  pageCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  timeSpent: {
    type: DataTypes.INTEGER,
    defaultValue: 0 // in seconds
  },
  violationCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  violationLogs: {
    type: DataTypes.JSONB,
    defaultValue: []
  },
  status: {
    type: DataTypes.ENUM('draft', 'in_progress', 'submitted', 'under_review', 'revision_needed', 'approved', 'graded'),
    defaultValue: 'draft'
  },
  submittedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  lastSavedAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'papers',
  timestamps: true
});

module.exports = Paper;
