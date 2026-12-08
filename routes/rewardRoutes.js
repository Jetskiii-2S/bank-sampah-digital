const express = require('express');
const { body, param } = require('express-validator');
const rewardController = require('../controllers/rewardController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const router = express.Router();

router.get('/', rewardController.listRewards);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('ID hadiah tidak valid')],
  validate,
  rewardController.getRewardById
);

router.post(
  '/',
  authenticate,
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Nama hadiah wajib diisi'),
    body('points_required').isInt({ min: 1 }).withMessage('points_required minimal 1'),
    body('stock').optional().isInt({ min: 0 }).withMessage('stock minimal 0'),
  ],
  validate,
  rewardController.createReward
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  [
    param('id').isInt({ min: 1 }).withMessage('ID hadiah tidak valid'),
    body('points_required').optional().isInt({ min: 1 }),
    body('stock').optional().isInt({ min: 0 }),
    body('is_active').optional().isBoolean(),
  ],
  validate,
  rewardController.updateReward
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  [param('id').isInt({ min: 1 }).withMessage('ID hadiah tidak valid')],
  validate,
  rewardController.deleteReward
);

module.exports = router;
