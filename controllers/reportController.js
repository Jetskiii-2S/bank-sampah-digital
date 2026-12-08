const { Op, fn, col, literal } = require('sequelize');
const {
  Deposit,
  DepositDetail,
  WasteType,
  WasteCategory,
  Withdrawal,
  Redemption,
  User,
} = require('../models');
const { asyncHandler } = require('../middlewares/errorHandler');

const buildDateRangeFilter = (startDate, endDate, field) => {
  if (!startDate && !endDate) return {};
  const range = {};
  if (startDate) range[Op.gte] = new Date(`${startDate}T00:00:00`);
  if (endDate) range[Op.lte] = new Date(`${endDate}T23:59:59`);
  return { [field]: range };
};

const getSummary = asyncHandler(async (req, res) => {
  const { start_date, end_date, bank_sampah_id } = req.query;

  const depositWhere = {
    ...buildDateRangeFilter(start_date, end_date, 'deposited_at'),
    ...(bank_sampah_id ? { bank_sampah_id } : {}),
  };

  const withdrawalWhere = {
    status: 'completed',
    ...buildDateRangeFilter(start_date, end_date, 'processed_at'),
    ...(bank_sampah_id ? { bank_sampah_id } : {}),
  };

  const redemptionWhere = {
    status: { [Op.ne]: 'cancelled' },
    ...buildDateRangeFilter(start_date, end_date, 'redeemed_at'),
    ...(bank_sampah_id ? { bank_sampah_id } : {}),
  };

  const [depositAgg, withdrawalAgg, redemptionAgg] = await Promise.all([
    Deposit.findOne({
      where: depositWhere,
      attributes: [
        [fn('COUNT', col('id')), 'total_deposits'],
        [fn('COALESCE', fn('SUM', col('total_weight_kg')), 0), 'total_weight_kg'],
        [fn('COALESCE', fn('SUM', col('total_amount')), 0), 'total_amount'],
        [fn('COALESCE', fn('SUM', col('total_points')), 0), 'total_points_earned'],
      ],
      raw: true,
    }),
    Withdrawal.findOne({
      where: withdrawalWhere,
      attributes: [
        [fn('COUNT', col('id')), 'total_withdrawals'],
        [fn('COALESCE', fn('SUM', col('amount')), 0), 'total_withdrawn_amount'],
      ],
      raw: true,
    }),
    Redemption.findOne({
      where: redemptionWhere,
      attributes: [
        [fn('COUNT', col('id')), 'total_redemptions'],
        [fn('COALESCE', fn('SUM', col('points_spent')), 0), 'total_points_spent'],
      ],
      raw: true,
    }),
  ]);

  res.json({
    success: true,
    data: {
      deposits: {
        count: Number(depositAgg.total_deposits),
        total_weight_kg: Number(depositAgg.total_weight_kg),
        total_amount: Number(depositAgg.total_amount),
        total_points_earned: Number(depositAgg.total_points_earned),
      },
      withdrawals: {
        count: Number(withdrawalAgg.total_withdrawals),
        total_amount: Number(withdrawalAgg.total_withdrawn_amount),
      },
      redemptions: {
        count: Number(redemptionAgg.total_redemptions),
        total_points_spent: Number(redemptionAgg.total_points_spent),
      },
    },
  });
});

const getWasteBreakdown = asyncHandler(async (req, res) => {
  const { start_date, end_date, bank_sampah_id } = req.query;

  const depositWhere = {
    ...buildDateRangeFilter(start_date, end_date, 'deposited_at'),
    ...(bank_sampah_id ? { bank_sampah_id } : {}),
  };

  const breakdown = await DepositDetail.findAll({
    attributes: [
      'waste_type_id',
      [fn('SUM', col('weight_kg')), 'total_weight_kg'],
      [fn('SUM', col('subtotal_amount')), 'total_amount'],
      [fn('SUM', col('subtotal_points')), 'total_points'],
    ],
    include: [
      {
        model: Deposit,
        as: 'deposit',
        attributes: [],
        where: depositWhere,
      },
      {
        model: WasteType,
        as: 'wasteType',
        attributes: ['id', 'name', 'unit'],
        include: [{ model: WasteCategory, as: 'category', attributes: ['id', 'name'] }],
      },
    ],
    group: ['waste_type_id', 'wasteType.id', 'wasteType->category.id'],
    order: [[literal('total_weight_kg'), 'DESC']],
  });

  res.json({
    success: true,
    data: breakdown,
  });
});

const getNasabahLeaderboard = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 10, 50);

  const leaderboard = await Deposit.findAll({
    attributes: [
      'nasabah_id',
      [fn('COUNT', col('Deposit.id')), 'total_deposits'],
      [fn('SUM', col('total_weight_kg')), 'total_weight_kg'],
      [fn('SUM', col('total_amount')), 'total_amount'],
      [fn('SUM', col('total_points')), 'total_points'],
    ],
    include: [{ model: User, as: 'nasabah', attributes: ['id', 'name', 'email'] }],
    group: ['nasabah_id', 'nasabah.id'],
    order: [[literal('total_weight_kg'), 'DESC']],
    limit,
  });

  res.json({
    success: true,
    data: leaderboard,
  });
});

module.exports = {
  getSummary,
  getWasteBreakdown,
  getNasabahLeaderboard,
};
