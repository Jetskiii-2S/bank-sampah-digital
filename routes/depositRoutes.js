const express = require('express');
const { body, param } = require('express-validator');
const depositController = require('../controllers/depositController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('admin', 'petugas', 'nasabah'), depositController.listDeposits);

router.get(
  '/:id',
  authorize('admin', 'petugas', 'nasabah'),
  [param('id').isInt({ min: 1 }).withMessage('ID setoran tidak valid')],
  validate,
  depositController.getDepositById
);

router.post(
  '/',
  authorize('petugas', 'admin'),
  [
    body('nasabah_id').isInt({ min: 1 }).withMessage('nasabah_id wajib diisi'),
    body('bank_sampah_id').optional().isInt({ min: 1 }),
    body('items')
      .isArray({ min: 1 })
      .withMessage('items setoran minimal berisi 1 jenis sampah'),
    body('items.*.waste_type_id')
      .isInt({ min: 1 })
      .withMessage('waste_type_id pada setiap item wajib valid'),
    body('items.*.weight_kg')
      .isFloat({ gt: 0 })
      .withMessage('weight_kg pada setiap item harus lebih dari 0'),
  ],
  validate,
  depositController.createDeposit
);

module.exports = router;
