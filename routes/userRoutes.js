const express = require('express');
const { body, param } = require('express-validator');
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('admin', 'petugas'), userController.listUsers);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('ID user tidak valid')],
  validate,
  userController.getUserById
);

router.post(
  '/',
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Nama wajib diisi'),
    body('email').trim().isEmail().withMessage('Format email tidak valid').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter'),
    body('role_name')
      .isIn(['admin', 'petugas', 'nasabah'])
      .withMessage('role_name harus admin, petugas, atau nasabah'),
    body('bank_sampah_id').optional({ nullable: true }).isInt({ min: 1 }),
  ],
  validate,
  userController.createUser
);

router.patch(
  '/:id',
  authorize('admin'),
  [
    param('id').isInt({ min: 1 }).withMessage('ID user tidak valid'),
    body('role_name').optional().isIn(['admin', 'petugas', 'nasabah']),
    body('bank_sampah_id').optional({ nullable: true }).isInt({ min: 1 }),
    body('is_active').optional().isBoolean(),
  ],
  validate,
  userController.updateUser
);

module.exports = router;
