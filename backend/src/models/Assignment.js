const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');

const Assignment = sequelize.define('Assignment', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING(300),
    allowNull: false
  },
  subject: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  templateId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  angkatanId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: false
  },
  deadline: {
    type: DataTypes.DATE,
    allowNull: false
  },
  timerDuration: {
    type: DataTypes.INTEGER,
    defaultValue: 10800, // 3 hours in seconds
    allowNull: false
  },
  chapterSchedules: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: []
  },
  status: {
    type: DataTypes.ENUM('draft', 'scheduled', 'active', 'closed', 'archived'),
    defaultValue: 'draft'
  },
  totalWords: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'assignments',
  timestamps: true
});

module.exports = Assignment;
