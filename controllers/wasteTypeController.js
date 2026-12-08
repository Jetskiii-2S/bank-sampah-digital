const { WasteCategory, WasteType } = require('../models');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

const listCategories = asyncHandler(async (req, res) => {
  const categories = await WasteCategory.findAll({
    order: [['id', 'ASC']],
  });

  res.json({
    success: true,
    data: categories,
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const category = await WasteCategory.create({
    name,
    description: description || null,
  });

  res.status(201).json({
    success: true,
    message: 'Kategori sampah berhasil ditambahkan',
    data: category,
  });
});

const listWasteTypes = asyncHandler(async (req, res) => {
  const { category_id, is_active } = req.query;
  const where = {};

  if (category_id) where.category_id = category_id;
  if (is_active !== undefined) where.is_active = is_active === 'true';

  const wasteTypes = await WasteType.findAll({
    where,
    include: [{ model: WasteCategory, as: 'category', attributes: ['id', 'name'] }],
    order: [['id', 'ASC']],
  });

  res.json({
    success: true,
    data: wasteTypes,
  });
});

const getWasteTypeById = asyncHandler(async (req, res) => {
  const wasteType = await WasteType.findByPk(req.params.id, {
    include: [{ model: WasteCategory, as: 'category', attributes: ['id', 'name'] }],
  });

  if (!wasteType) {
    throw new AppError(404, 'Jenis sampah tidak ditemukan');
  }

  res.json({
    success: true,
    data: wasteType,
  });
});

const createWasteType = asyncHandler(async (req, res) => {
  const { category_id, name, unit, price_per_kg, points_per_kg, is_active } = req.body;

  const category = await WasteCategory.findByPk(category_id);
  if (!category) {
    throw new AppError(400, 'Kategori sampah tidak ditemukan');
  }

  const wasteType = await WasteType.create({
    category_id,
    name,
    unit: unit || 'kg',
    price_per_kg,
    points_per_kg,
    is_active: is_active !== undefined ? is_active : true,
  });

  res.status(201).json({
    success: true,
    message: 'Jenis sampah berhasil ditambahkan',
    data: wasteType,
  });
});

const updateWasteType = asyncHandler(async (req, res) => {
  const wasteType = await WasteType.findByPk(req.params.id);
  if (!wasteType) {
    throw new AppError(404, 'Jenis sampah tidak ditemukan');
  }

  const { category_id, name, unit, price_per_kg, points_per_kg, is_active } = req.body;

  if (category_id !== undefined) {
    const category = await WasteCategory.findByPk(category_id);
    if (!category) throw new AppError(400, 'Kategori sampah tidak ditemukan');
  }

  await wasteType.update({
    ...(category_id !== undefined && { category_id }),
    ...(name !== undefined && { name }),
    ...(unit !== undefined && { unit }),
    ...(price_per_kg !== undefined && { price_per_kg }),
    ...(points_per_kg !== undefined && { points_per_kg }),
    ...(is_active !== undefined && { is_active }),
  });

  res.json({
    success: true,
    message: 'Jenis sampah berhasil diperbarui',
    data: wasteType,
  });
});

const deleteWasteType = asyncHandler(async (req, res) => {
  const wasteType = await WasteType.findByPk(req.params.id);
  if (!wasteType) {
    throw new AppError(404, 'Jenis sampah tidak ditemukan');
  }

  await wasteType.update({ is_active: false });

  res.json({
    success: true,
    message: 'Jenis sampah dinonaktifkan',
    data: wasteType,
  });
});

module.exports = {
  listCategories,
  createCategory,
  listWasteTypes,
  getWasteTypeById,
  createWasteType,
  updateWasteType,
  deleteWasteType,
};
