const jwt = require('jsonwebtoken');
const config = require('../config');
const { User, Role } = require('../models');
const { AppError, asyncHandler } = require('./errorHandler');

const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError(401, 'Token autentikasi tidak ditemukan');
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, config.jwt.secret);

  const user = await User.findByPk(decoded.id, {
    include: [{ model: Role, as: 'role', attributes: ['id', 'name'] }],
  });

  if (!user || !user.is_active) {
    throw new AppError(401, 'Akun tidak ditemukan atau tidak aktif');
  }

  req.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name,
    role_id: user.role_id,
    bank_sampah_id: user.bank_sampah_id,
  };

  next();
});

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError(401, 'Pengguna belum terautentikasi'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError(
        403,
        `Akses ditolak. Endpoint ini memerlukan role: ${allowedRoles.join(', ')}`
      )
    );
  }

  return next();
};

module.exports = {
  authenticate,
  authorize,
};
