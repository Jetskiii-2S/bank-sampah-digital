const express = require('express');
const { body, param } = require('express-validator');
const redemptionController = require('../controllers/redemptionController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('admin', 'petugas', 'nasabah'), redemptionController.listRedemptions);

router.post(
  '/',
  authorize('nasabah'),
  [
    body('reward_id').isInt({ min: 1 }).withMessage('reward_id wajib diisi'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('quantity minimal 1'),
    body('bank_sampah_id').optional().isInt({ min: 1 }),
  ],
  validate,
  redemptionController.createRedemption
);

router.patch(
  '/:id/process',
  authorize('petugas', 'admin'),
  [
    param('id').isInt({ min: 1 }).withMessage('ID penukaran tidak valid'),
    body('status')
      .isIn(['approved', 'completed', 'cancelled'])
      .withMessage('status harus approved, completed, atau cancelled'),
  ],
  validate,
  redemptionController.processRedemption
);

module.exports = router;
