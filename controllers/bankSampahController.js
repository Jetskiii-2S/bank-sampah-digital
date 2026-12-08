const { BankSampah } = require('../models');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

const listLocations = asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.is_active !== undefined) {
    where.is_active = req.query.is_active === 'true';
  }

  const locations = await BankSampah.findAll({
    where,
    order: [['id', 'ASC']],
  });

  res.json({
    success: true,
    data: locations,
  });
});

const createLocation = asyncHandler(async (req, res) => {
  const { name, address, phone, latitude, longitude, is_active } = req.body;

  const location = await BankSampah.create({
    name,
    address,
    phone: phone || null,
    latitude: latitude ?? null,
    longitude: longitude ?? null,
    is_active: is_active !== undefined ? is_active : true,
  });

  res.status(201).json({
    success: true,
    message: 'Lokasi bank sampah berhasil ditambahkan',
    data: location,
  });
});

const updateLocation = asyncHandler(async (req, res) => {
  const location = await BankSampah.findByPk(req.params.id);
  if (!location) {
    throw new AppError(404, 'Lokasi bank sampah tidak ditemukan');
  }

  const { name, address, phone, latitude, longitude, is_active } = req.body;
  await location.update({
    ...(name !== undefined && { name }),
    ...(address !== undefined && { address }),
    ...(phone !== undefined && { phone }),
    ...(latitude !== undefined && { latitude }),
    ...(longitude !== undefined && { longitude }),
    ...(is_active !== undefined && { is_active }),
  });

  res.json({
    success: true,
    message: 'Lokasi bank sampah berhasil diperbarui',
    data: location,
  });
});

const deleteLocation = asyncHandler(async (req, res) => {
  const location = await BankSampah.findByPk(req.params.id);
  if (!location) {
    throw new AppError(404, 'Lokasi bank sampah tidak ditemukan');
  }

  await location.update({ is_active: false });

  res.json({
    success: true,
    message: 'Lokasi bank sampah dinonaktifkan',
    data: location,
  });
});

module.exports = {
  listLocations,
  createLocation,
  updateLocation,
  deleteLocation,
};
