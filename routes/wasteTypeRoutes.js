const express = require('express');
const { body, param } = require('express-validator');
const wasteTypeController = require('../controllers/wasteTypeController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const router = express.Router();

router.get('/categories', wasteTypeController.listCategories);

router.post(
  '/categories',
  authenticate,
  authorize('admin'),
  [body('name').trim().notEmpty().withMessage('Nama kategori wajib diisi')],
  validate,
  wasteTypeController.createCategory
);

router.get('/', wasteTypeController.listWasteTypes);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('ID jenis sampah tidak valid')],
  validate,
  wasteTypeController.getWasteTypeById
);

router.post(
  '/',
  authenticate,
  authorize('admin'),
  [
    body('category_id').isInt({ min: 1 }).withMessage('category_id wajib berupa angka'),
    body('name').trim().notEmpty().withMessage('Nama jenis sampah wajib diisi'),
    body('price_per_kg').isFloat({ min: 0 }).withMessage('price_per_kg minimal 0'),
    body('points_per_kg').isInt({ min: 0 }).withMessage('points_per_kg minimal 0'),
  ],
  validate,
  wasteTypeController.createWasteType
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  [
    param('id').isInt({ min: 1 }).withMessage('ID jenis sampah tidak valid'),
    body('category_id').optional().isInt({ min: 1 }),
    body('price_per_kg').optional().isFloat({ min: 0 }),
    body('points_per_kg').optional().isInt({ min: 0 }),
    body('is_active').optional().isBoolean(),
  ],
  validate,
  wasteTypeController.updateWasteType
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  [param('id').isInt({ min: 1 }).withMessage('ID jenis sampah tidak valid')],
  validate,
  wasteTypeController.deleteWasteType
);

module.exports = router;
