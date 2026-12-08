const bcrypt = require('bcrypt');
const { sequelize, User, Role, BankSampah, Wallet } = require('../models');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

const listUsers = asyncHandler(async (req, res) => {
  const { role, bank_sampah_id, is_active } = req.query;
  const where = {};

  if (bank_sampah_id) where.bank_sampah_id = bank_sampah_id;
  if (is_active !== undefined) where.is_active = is_active === 'true';

  const roleInclude = {
    model: Role,
    as: 'role',
    attributes: ['id', 'name'],
    ...(role ? { where: { name: role } } : {}),
  };

  const users = await User.findAll({
    where,
    include: [
      roleInclude,
      { model: BankSampah, as: 'bankSampah', attributes: ['id', 'name'] },
      { model: Wallet, as: 'wallet', attributes: ['id', 'balance', 'points_balance'] },
    ],
    order: [['id', 'DESC']],
  });

  res.json({
    success: true,
    data: users,
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const targetId = Number(req.params.id);
  if (req.user.role === 'nasabah' && req.user.id !== targetId) {
    throw new AppError(403, 'Anda hanya dapat melihat profil sendiri');
  }

  const user = await User.findByPk(targetId, {
    include: [
      { model: Role, as: 'role', attributes: ['id', 'name'] },
      { model: BankSampah, as: 'bankSampah', attributes: ['id', 'name', 'address'] },
      { model: Wallet, as: 'wallet', attributes: ['id', 'balance', 'points_balance'] },
    ],
  });

  if (!user) {
    throw new AppError(404, 'Pengguna tidak ditemukan');
  }

  res.json({
    success: true,
    data: user,
  });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role_name, bank_sampah_id, phone, address } = req.body;

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw new AppError(409, 'Email sudah terdaftar');
  }

  const role = await Role.findOne({ where: { name: role_name } });
  if (!role) {
    throw new AppError(400, 'Role tidak valid');
  }

  if (bank_sampah_id) {
    const bank = await BankSampah.findByPk(bank_sampah_id);
    if (!bank) {
      throw new AppError(400, 'Lokasi bank sampah tidak ditemukan');
    }
  }

  const password_hash = await bcrypt.hash(password, 10);

  const createdUser = await sequelize.transaction(async (t) => {
    const user = await User.create(
      {
        role_id: role.id,
        bank_sampah_id: bank_sampah_id || null,
        name,
        email,
        password_hash,
        phone: phone || null,
        address: address || null,
      },
      { transaction: t }
    );

    if (role.name === 'nasabah') {
      await Wallet.create(
        {
          user_id: user.id,
          balance: 0.0,
          points_balance: 0,
        },
        { transaction: t }
      );
    }

    return user;
  });

  const userData = await User.findByPk(createdUser.id, {
    include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
  });

  res.status(201).json({
    success: true,
    message: 'Pengguna berhasil dibuat',
    data: userData,
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) {
    throw new AppError(404, 'Pengguna tidak ditemukan');
  }

  const { name, phone, address, bank_sampah_id, is_active, role_name } = req.body;
  const updates = {};

  if (name !== undefined) updates.name = name;
  if (phone !== undefined) updates.phone = phone;
  if (address !== undefined) updates.address = address;
  if (is_active !== undefined) updates.is_active = is_active;

  if (bank_sampah_id !== undefined) {
    if (bank_sampah_id !== null) {
      const bank = await BankSampah.findByPk(bank_sampah_id);
      if (!bank) throw new AppError(400, 'Lokasi bank sampah tidak ditemukan');
    }
    updates.bank_sampah_id = bank_sampah_id;
  }

  if (role_name !== undefined) {
    const role = await Role.findOne({ where: { name: role_name } });
    if (!role) throw new AppError(400, 'Role tidak valid');
    updates.role_id = role.id;
  }

  await user.update(updates);

  const updated = await User.findByPk(user.id, {
    include: [
      { model: Role, as: 'role', attributes: ['id', 'name'] },
      { model: BankSampah, as: 'bankSampah', attributes: ['id', 'name'] },
    ],
  });

  res.json({
    success: true,
    message: 'Data pengguna berhasil diperbarui',
    data: updated,
  });
});

module.exports = {
  listUsers,
  getUserById,
  createUser,
  updateUser,
};
