const express = require('express');
const { body, param } = require('express-validator');
const walletController = require('../controllers/walletController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const router = express.Router();

router.use(authenticate);

router.get('/me', authorize('nasabah'), walletController.getMyWallet);

router.get('/withdrawals', authorize('admin', 'petugas', 'nasabah'), walletController.listWithdrawals);

router.post(
  '/withdrawals',
  authorize('nasabah'),
  [
    body('amount').isFloat({ gt: 0 }).withMessage('Nominal penarikan harus lebih dari 0'),
    body('bank_sampah_id').optional().isInt({ min: 1 }),
  ],
  validate,
  walletController.requestWithdrawal
);

router.patch(
  '/withdrawals/:id/process',
  authorize('petugas', 'admin'),
  [
    param('id').isInt({ min: 1 }).withMessage('ID penarikan tidak valid'),
    body('status')
      .isIn(['approved', 'completed', 'rejected'])
      .withMessage('status harus approved, completed, atau rejected'),
  ],
  validate,
  walletController.processWithdrawal
);

router.get(
  '/:userId',
  authorize('admin', 'petugas'),
  [param('userId').isInt({ min: 1 }).withMessage('userId tidak valid')],
  validate,
  walletController.getWalletByUserId
);

module.exports = router;
