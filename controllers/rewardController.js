const { Reward } = require('../models');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

const listRewards = asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.is_active !== undefined) {
    where.is_active = req.query.is_active === 'true';
  }

  const rewards = await Reward.findAll({
    where,
    order: [['points_required', 'ASC'], ['id', 'ASC']],
  });

  res.json({
    success: true,
    data: rewards,
  });
});

const getRewardById = asyncHandler(async (req, res) => {
  const reward = await Reward.findByPk(req.params.id);
  if (!reward) {
    throw new AppError(404, 'Hadiah/sembako tidak ditemukan');
  }

  res.json({
    success: true,
    data: reward,
  });
});

const createReward = asyncHandler(async (req, res) => {
  const { name, description, points_required, stock, is_active } = req.body;

  const reward = await Reward.create({
    name,
    description: description || null,
    points_required,
    stock: stock ?? 0,
    is_active: is_active !== undefined ? is_active : true,
  });

  res.status(201).json({
    success: true,
    message: 'Hadiah/sembako berhasil ditambahkan',
    data: reward,
  });
});

const updateReward = asyncHandler(async (req, res) => {
  const reward = await Reward.findByPk(req.params.id);
  if (!reward) {
    throw new AppError(404, 'Hadiah/sembako tidak ditemukan');
  }

  const { name, description, points_required, stock, is_active } = req.body;
  await reward.update({
    ...(name !== undefined && { name }),
    ...(description !== undefined && { description }),
    ...(points_required !== undefined && { points_required }),
    ...(stock !== undefined && { stock }),
    ...(is_active !== undefined && { is_active }),
  });

  res.json({
    success: true,
    message: 'Hadiah/sembako berhasil diperbarui',
    data: reward,
  });
});

const deleteReward = asyncHandler(async (req, res) => {
  const reward = await Reward.findByPk(req.params.id);
  if (!reward) {
    throw new AppError(404, 'Hadiah/sembako tidak ditemukan');
  }

  await reward.update({ is_active: false });

  res.json({
    success: true,
    message: 'Hadiah/sembako dinonaktifkan',
    data: reward,
  });
});

module.exports = {
  listRewards,
  getRewardById,
  createReward,
  updateReward,
  deleteReward,
};
