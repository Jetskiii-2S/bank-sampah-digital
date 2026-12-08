const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const bankSampahRoutes = require('./bankSampahRoutes');
const wasteTypeRoutes = require('./wasteTypeRoutes');
const depositRoutes = require('./depositRoutes');
const walletRoutes = require('./walletRoutes');
const rewardRoutes = require('./rewardRoutes');
const redemptionRoutes = require('./redemptionRoutes');
const reportRoutes = require('./reportRoutes');

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Bank Sampah Digital API is running',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/bank-sampah', bankSampahRoutes);
router.use('/waste-types', wasteTypeRoutes);
router.use('/deposits', depositRoutes);
router.use('/wallets', walletRoutes);
router.use('/rewards', rewardRoutes);
router.use('/redemptions', redemptionRoutes);
router.use('/reports', reportRoutes);

module.exports = router;
