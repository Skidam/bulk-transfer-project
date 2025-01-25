// src/models/BatchTransfer.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const BatchTransfer = sequelize.define('BatchTransfer', {
  batchId: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  chain: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  token: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  recipientsCount: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  totalAmount: {
    type: DataTypes.DECIMAL(36, 18),
    allowNull: false,
  },
  txHash: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'pending',
  },
  error: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'BatchTransfers',
});

module.exports = BatchTransfer;
