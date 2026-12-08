const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { sequelize, User, Role, Wallet, BankSampah } = require('../models');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

const signToken = (user, roleName) =>
  jwt.sign(
    { id: user.id, email: user.email, role: roleName },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, address, bank_sampah_id } = req.body;

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw new AppError(409, 'Email sudah terdaftar');
  }

  const nasabahRole = await Role.findOne({ where: { name: 'nasabah' } });
  if (!nasabahRole) {
    throw new AppError(500, 'Role nasabah belum tersedia di database');
  }

  if (bank_sampah_id) {
    const bank = await BankSampah.findByPk(bank_sampah_id);
    if (!bank || !bank.is_active) {
      throw new AppError(400, 'Lokasi bank sampah tidak ditemukan atau tidak aktif');
    }
  }

  const password_hash = await bcrypt.hash(password, 10);

  const createdUser = await sequelize.transaction(async (t) => {
    const user = await User.create(
      {
        role_id: nasabahRole.id,
        bank_sampah_id: bank_sampah_id || null,
        name,
        email,
        password_hash,
        phone: phone || null,
        address: address || null,
      },
      { transaction: t }
    );

    await Wallet.create(
      {
        user_id: user.id,
        balance: 0.0,
        points_balance: 0,
      },
      { transaction: t }
    );

    return user;
  });

  const token = signToken(createdUser, 'nasabah');

  res.status(201).json({
    success: true,
    message: 'Registrasi nasabah berhasil',
    data: {
      token,
      user: {
        id: createdUser.id,
        name: createdUser.name,
        email: createdUser.email,
        role: 'nasabah',
        bank_sampah_id: createdUser.bank_sampah_id,
      },
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.scope('withPassword').findOne({
    where: { email },
    include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
  });

  if (!user) {
    throw new AppError(401, 'Email atau password salah');
  }

  if (!user.is_active) {
    throw new AppError(403, 'Akun Anda dinonaktifkan. Hubungi admin');
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    throw new AppError(401, 'Email atau password salah');
  }

  const token = signToken(user, user.role.name);

  res.json({
    success: true,
    message: 'Login berhasil',
    data: {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.name,
        bank_sampah_id: user.bank_sampah_id,
      },
    },
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    include: [
      { model: Role, as: 'role', attributes: ['id', 'name'] },
      { model: BankSampah, as: 'bankSampah', attributes: ['id', 'name', 'address'] },
      { model: Wallet, as: 'wallet', attributes: ['id', 'balance', 'points_balance', 'updated_at'] },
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

module.exports = {
  register,
  login,
  me,
};
