const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');

const Template = sequelize.define('Template', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  createdBy: {
    type: DataTypes.UUID,
    allowNull: false
  },
  angkatanId: {
    type: DataTypes.UUID,
    allowNull: true
  },
  settings: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: {
      paperSize: 'A4',
      orientation: 'portrait',
      margins: { top: 4, bottom: 3, left: 4, right: 3 },
      font: { family: 'Times New Roman', size: 12, lineHeight: 1.5 },
      paragraph: { indent: 1.27, spacing: 1.5 }
    }
  },
  pages: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: []
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'templates',
  timestamps: true
});

module.exports = Template;
