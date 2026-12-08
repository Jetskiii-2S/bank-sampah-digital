const {
  sequelize,
  Redemption,
  Reward,
  Wallet,
  WalletTransaction,
  BankSampah,
  User,
} = require('../models');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

const listRedemptions = asyncHandler(async (req, res) => {
  const { status, bank_sampah_id } = req.query;
  const where = {};

  if (req.user.role === 'nasabah') {
    where.user_id = req.user.id;
  } else {
    if (status) where.status = status;
    if (bank_sampah_id) where.bank_sampah_id = bank_sampah_id;
  }

  const redemptions = await Redemption.findAll({
    where,
    include: [
      { model: User, as: 'nasabah', attributes: ['id', 'name', 'email'] },
      { model: User, as: 'processor', attributes: ['id', 'name'] },
      { model: Reward, as: 'reward', attributes: ['id', 'name', 'points_required'] },
      { model: BankSampah, as: 'bankSampah', attributes: ['id', 'name'] },
    ],
    order: [['redeemed_at', 'DESC'], ['id', 'DESC']],
  });

  res.json({
    success: true,
    data: redemptions,
  });
});

const createRedemption = asyncHandler(async (req, res) => {
  const { reward_id, quantity = 1, bank_sampah_id } = req.body;
  const targetBankId = bank_sampah_id || req.user.bank_sampah_id;

  if (!targetBankId) {
    throw new AppError(400, 'bank_sampah_id wajib diisi');
  }

  const bank = await BankSampah.findByPk(targetBankId);
  if (!bank || !bank.is_active) {
    throw new AppError(400, 'Lokasi bank sampah tidak ditemukan atau tidak aktif');
  }

  const result = await sequelize.transaction(async (t) => {
    const reward = await Reward.findByPk(reward_id, {
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!reward || !reward.is_active) {
      throw new AppError(404, 'Hadiah/sembako tidak ditemukan atau tidak aktif');
    }

    const qty = Number(quantity);
    if (reward.stock < qty) {
      throw new AppError(400, `Stok hadiah tidak mencukupi (tersisa ${reward.stock})`);
    }

    const wallet = await Wallet.findOne({
      where: { user_id: req.user.id },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!wallet) {
      throw new AppError(404, 'Dompet nasabah tidak ditemukan');
    }

    const pointsSpent = reward.points_required * qty;
    if (wallet.points_balance < pointsSpent) {
      throw new AppError(
        400,
        `Poin tidak mencukupi (butuh ${pointsSpent} poin, tersedia ${wallet.points_balance} poin)`
      );
    }

    const newPoints = wallet.points_balance - pointsSpent;
    await wallet.update({ points_balance: newPoints }, { transaction: t });
    await reward.update({ stock: reward.stock - qty }, { transaction: t });

    const redemption = await Redemption.create(
      {
        user_id: req.user.id,
        reward_id: reward.id,
        bank_sampah_id: targetBankId,
        quantity: qty,
        points_spent: pointsSpent,
        status: 'pending',
        redeemed_at: new Date(),
      },
      { transaction: t }
    );

    await WalletTransaction.create(
      {
        wallet_id: wallet.id,
        transaction_type: 'redemption_debit',
        reference_type: 'redemption',
        reference_id: redemption.id,
        amount_delta: '0.00',
        points_delta: -pointsSpent,
        balance_after: wallet.balance,
        points_after: newPoints,
        description: `Penukaran ${qty}x ${reward.name}`,
      },
      { transaction: t }
    );

    return { redemption, wallet };
  });

  res.status(201).json({
    success: true,
    message: 'Penukaran poin berhasil diajukan dan poin telah dipotong',
    data: {
      redemption: result.redemption,
      wallet: {
        balance: result.wallet.balance,
        points_balance: result.wallet.points_balance,
      },
    },
  });
});

const processRedemption = asyncHandler(async (req, res) => {
  const { status } = req.body; // approved | completed | cancelled

  const updated = await sequelize.transaction(async (t) => {
    const redemption = await Redemption.findByPk(req.params.id, {
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!redemption) {
      throw new AppError(404, 'Data penukaran poin tidak ditemukan');
    }

    if (['completed', 'cancelled'].includes(redemption.status)) {
      throw new AppError(400, `Penukaran sudah berstatus '${redemption.status}'`);
    }

    if (status === 'cancelled') {
      const wallet = await Wallet.findOne({
        where: { user_id: redemption.user_id },
        lock: t.LOCK.UPDATE,
        transaction: t,
      });

      const reward = await Reward.findByPk(redemption.reward_id, {
        lock: t.LOCK.UPDATE,
        transaction: t,
      });

      if (reward) {
        await reward.update(
          { stock: reward.stock + redemption.quantity },
          { transaction: t }
        );
      }

      if (wallet) {
        const refundedPoints = wallet.points_balance + redemption.points_spent;
        await wallet.update({ points_balance: refundedPoints }, { transaction: t });

        await WalletTransaction.create(
          {
            wallet_id: wallet.id,
            transaction_type: 'adjustment',
            reference_type: 'redemption',
            reference_id: redemption.id,
            amount_delta: '0.00',
            points_delta: redemption.points_spent,
            balance_after: wallet.balance,
            points_after: refundedPoints,
            description: `Pengembalian poin pembatalan penukaran #${redemption.id}`,
          },
          { transaction: t }
        );
      }
    }

    await redemption.update(
      {
        status,
        processed_by: req.user.id,
      },
      { transaction: t }
    );

    return redemption;
  });

  res.json({
    success: true,
    message: `Status penukaran poin berhasil diperbarui menjadi '${status}'`,
    data: updated,
  });
});

module.exports = {
  listRedemptions,
  createRedemption,
  processRedemption,
};
