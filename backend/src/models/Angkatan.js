const { DataTypes } = require('sequelize');
const { sequelize } = require('../database/connection');

const Angkatan = sequelize.define('Angkatan', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  startDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  endDate: {
    type: DataTypes.DATE,
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('active', 'completed', 'archived'),
    defaultValue: 'active'
  },
  totalSiswa: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'angkatan',
  timestamps: true
});

module.exports = Angkatan;
