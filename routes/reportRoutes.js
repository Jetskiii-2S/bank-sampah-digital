const express = require('express');
const { query } = require('express-validator');
const reportController = require('../controllers/reportController');
const { authenticate, authorize } = require('../middlewares/auth');
const validate = require('../middlewares/validate');

const router = express.Router();

const dateRangeRules = [
  query('start_date').optional().isISO8601().withMessage('Format start_date harus YYYY-MM-DD'),
  query('end_date').optional().isISO8601().withMessage('Format end_date harus YYYY-MM-DD'),
  query('bank_sampah_id').optional().isInt({ min: 1 }),
];

router.use(authenticate, authorize('admin', 'petugas'));

router.get('/summary', dateRangeRules, validate, reportController.getSummary);
router.get('/waste-breakdown', dateRangeRules, validate, reportController.getWasteBreakdown);
router.get('/nasabah-leaderboard', reportController.getNasabahLeaderboard);

module.exports = router;
