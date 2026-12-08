const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DepositDetail = sequelize.define(
  'DepositDetail',
  {
    id: {
      type: DataTypes.BIGINT,
      autoIncrement: true,
      primaryKey: true,
    },
    deposit_id: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    waste_type_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    weight_kg: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    price_per_kg_snapshot: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    points_per_kg_snapshot: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    subtotal_amount: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
    },
    subtotal_points: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: 'deposit_details',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = DepositDetail;
