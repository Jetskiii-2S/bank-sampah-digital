const express = require('express');
const { body, param } = require('express-validator');
const bankSampahController = require('../controllers/bankSampahController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const router = express.Router();

router.get('/', bankSampahController.listLocations);

router.post(
  '/',
  authenticate,
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Nama lokasi wajib diisi'),
    body('address').trim().notEmpty().withMessage('Alamat wajib diisi'),
    body('latitude').optional({ nullable: true }).isFloat({ min: -90, max: 90 }),
    body('longitude').optional({ nullable: true }).isFloat({ min: -180, max: 180 }),
  ],
  validate,
  bankSampahController.createLocation
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  [
    param('id').isInt({ min: 1 }).withMessage('ID lokasi tidak valid'),
    body('latitude').optional({ nullable: true }).isFloat({ min: -90, max: 90 }),
    body('longitude').optional({ nullable: true }).isFloat({ min: -180, max: 180 }),
    body('is_active').optional().isBoolean(),
  ],
  validate,
  bankSampahController.updateLocation
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  [param('id').isInt({ min: 1 }).withMessage('ID lokasi tidak valid')],
  validate,
  bankSampahController.deleteLocation
);

module.exports = router;
