const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');

const Grade = sequelize.define('Grade', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  paperId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  pengujiId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  rubricScores: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {
      content: 0,
      structure: 0,
      language: 0,
      format: 0
    }
  },
  maxScores: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {
      content: 40,
      structure: 30,
      language: 20,
      format: 10
    }
  },
  totalScore: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  feedback: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  gradedAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'grades',
  timestamps: true
});

module.exports = Grade;
