const {
  sequelize,
  Wallet,
  WalletTransaction,
  Withdrawal,
  BankSampah,
  User,
} = require('../models');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

const getMyWallet = asyncHandler(async (req, res) => {
  const wallet = await Wallet.findOne({
    where: { user_id: req.user.id },
    include: [
      {
        model: WalletTransaction,
        as: 'transactions',
        separate: true,
        order: [['created_at', 'DESC'], ['id', 'DESC']],
        limit: 50,
      },
    ],
  });

  if (!wallet) {
    throw new AppError(404, 'Dompet belum tersedia untuk akun ini');
  }

  res.json({
    success: true,
    data: wallet,
  });
});

const getWalletByUserId = asyncHandler(async (req, res) => {
  const wallet = await Wallet.findOne({
    where: { user_id: req.params.userId },
    include: [
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
      {
        model: WalletTransaction,
        as: 'transactions',
        separate: true,
        order: [['created_at', 'DESC'], ['id', 'DESC']],
        limit: 50,
      },
    ],
  });

  if (!wallet) {
    throw new AppError(404, 'Dompet nasabah tidak ditemukan');
  }

  res.json({
    success: true,
    data: wallet,
  });
});

const requestWithdrawal = asyncHandler(async (req, res) => {
  const { amount, bank_sampah_id } = req.body;
  const targetBankId = bank_sampah_id || req.user.bank_sampah_id;

  if (!targetBankId) {
    throw new AppError(400, 'bank_sampah_id wajib diisi');
  }

  const bank = await BankSampah.findByPk(targetBankId);
  if (!bank || !bank.is_active) {
    throw new AppError(400, 'Lokasi bank sampah tidak ditemukan atau tidak aktif');
  }

  const wallet = await Wallet.findOne({ where: { user_id: req.user.id } });
  if (!wallet) {
    throw new AppError(404, 'Dompet tidak ditemukan');
  }

  if (Number(wallet.balance) < Number(amount)) {
    throw new AppError(400, 'Saldo tidak mencukupi untuk penarikan ini');
  }

  const withdrawal = await Withdrawal.create({
    user_id: req.user.id,
    bank_sampah_id: targetBankId,
    amount: Number(amount).toFixed(2),
    status: 'pending',
    requested_at: new Date(),
  });

  res.status(201).json({
    success: true,
    message: 'Pengajuan penarikan saldo berhasil dibuat',
    data: withdrawal,
  });
});

const listWithdrawals = asyncHandler(async (req, res) => {
  const { status, bank_sampah_id } = req.query;
  const where = {};

  if (req.user.role === 'nasabah') {
    where.user_id = req.user.id;
  } else {
    if (status) where.status = status;
    if (bank_sampah_id) where.bank_sampah_id = bank_sampah_id;
  }

  const withdrawals = await Withdrawal.findAll({
    where,
    include: [
      { model: User, as: 'nasabah', attributes: ['id', 'name', 'email'] },
      { model: User, as: 'processor', attributes: ['id', 'name'] },
      { model: BankSampah, as: 'bankSampah', attributes: ['id', 'name'] },
    ],
    order: [['requested_at', 'DESC'], ['id', 'DESC']],
  });

  res.json({
    success: true,
    data: withdrawals,
  });
});

const processWithdrawal = asyncHandler(async (req, res) => {
  const { status } = req.body; // approved | completed | rejected

  const updated = await sequelize.transaction(async (t) => {
    const withdrawal = await Withdrawal.findByPk(req.params.id, {
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!withdrawal) {
      throw new AppError(404, 'Data penarikan saldo tidak ditemukan');
    }

    if (['completed', 'rejected'].includes(withdrawal.status)) {
      throw new AppError(400, `Penarikan sudah berstatus '${withdrawal.status}'`);
    }

    if (status === 'completed') {
      const wallet = await Wallet.findOne({
        where: { user_id: withdrawal.user_id },
        lock: t.LOCK.UPDATE,
        transaction: t,
      });

      if (!wallet) {
        throw new AppError(404, 'Dompet nasabah tidak ditemukan');
      }

      const withdrawAmount = Number(withdrawal.amount);
      if (Number(wallet.balance) < withdrawAmount) {
        throw new AppError(400, 'Saldo nasabah tidak mencukupi saat pencairan');
      }

      const newBalance = Number((Number(wallet.balance) - withdrawAmount).toFixed(2));
      await wallet.update({ balance: newBalance.toFixed(2) }, { transaction: t });

      await WalletTransaction.create(
        {
          wallet_id: wallet.id,
          transaction_type: 'withdrawal_debit',
          reference_type: 'withdrawal',
          reference_id: withdrawal.id,
          amount_delta: (-withdrawAmount).toFixed(2),
          points_delta: 0,
          balance_after: newBalance.toFixed(2),
          points_after: wallet.points_balance,
          description: `Pencairan saldo #${withdrawal.id}`,
        },
        { transaction: t }
      );
    }

    await withdrawal.update(
      {
        status,
        processed_by: req.user.id,
        processed_at: new Date(),
      },
      { transaction: t }
    );

    return withdrawal;
  });

  res.json({
    success: true,
    message: `Status penarikan berhasil diperbarui menjadi '${status}'`,
    data: updated,
  });
});

module.exports = {
  getMyWallet,
  getWalletByUserId,
  requestWithdrawal,
  listWithdrawals,
  processWithdrawal,
};
