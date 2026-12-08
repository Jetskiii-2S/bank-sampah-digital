const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Deposit = sequelize.define(
  'Deposit',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    nasabah_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    petugas_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    bank_sampah_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    deposit_code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    total_weight_kg: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0.0,
    },
    total_amount: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      defaultValue: 0.0,
    },
    total_points: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    deposited_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'deposits',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Deposit;
