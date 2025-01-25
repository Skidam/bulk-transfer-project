// const mongoose = require('mongoose');

// const paymentSchema = new mongoose.Schema({
//   paymentId: { type: String, unique: true, required: true },
//   chain: { type: String, required: true },
//   token: { type: String, required: true },
//   wallet: { type: String, required: true },
//   amount: { type: String, required: true },
//   txHash: { type: String },
//   status: { type: String, default: 'pending' },
//   error: { type: String, default: '' },
//   createdAt: { type: Date, default: Date.now },
//   updatedAt: { type: Date, default: Date.now }
// });

// paymentSchema.pre('save', function(next) {
//   this.updatedAt = Date.now();
//   next();
// });

// module.exports = mongoose.model('Payment', paymentSchema);

// src/models/Payment.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Payment = sequelize.define('Payment', {
  paymentId: {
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
  wallet: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  amount: {
    type: DataTypes.DECIMAL(36, 18), // Adjust precision as needed
    allowNull: false,
  },
  txHash: {
    type: DataTypes.STRING,
    allowNull: true,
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
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
});

module.exports = Payment;
