const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const WalletTransaction = sequelize.define(
  'WalletTransaction',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    wallet_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    transaction_type: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    reference_type: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },
    reference_id: {
      type: DataTypes.BIGINT,
      allowNull: true,
    },
    amount_delta: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      defaultValue: 0.0,
    },
    points_delta: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    balance_after: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
    },
    points_after: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    tableName: 'wallet_transactions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);

module.exports = WalletTransaction;
