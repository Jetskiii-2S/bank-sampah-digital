const {
  sequelize,
  Deposit,
  DepositDetail,
  WasteType,
  User,
  Role,
  BankSampah,
  Wallet,
  WalletTransaction,
} = require('../models');
const { AppError, asyncHandler } = require('../middlewares/errorHandler');

const generateDepositCode = () => {
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = Math.floor(1000 + Math.random() * 9000);
  return `DEP-${datePart}-${randPart}-${Date.now().toString().slice(-4)}`;
};

const listDeposits = asyncHandler(async (req, res) => {
  const { nasabah_id, bank_sampah_id } = req.query;
  const where = {};

  if (req.user.role === 'nasabah') {
    where.nasabah_id = req.user.id;
  } else {
    if (nasabah_id) where.nasabah_id = nasabah_id;
    if (bank_sampah_id) where.bank_sampah_id = bank_sampah_id;
  }

  const deposits = await Deposit.findAll({
    where,
    include: [
      { model: User, as: 'nasabah', attributes: ['id', 'name', 'email'] },
      { model: User, as: 'petugas', attributes: ['id', 'name', 'email'] },
      { model: BankSampah, as: 'bankSampah', attributes: ['id', 'name'] },
      {
        model: DepositDetail,
        as: 'details',
        include: [{ model: WasteType, as: 'wasteType', attributes: ['id', 'name', 'unit'] }],
      },
    ],
    order: [['deposited_at', 'DESC'], ['id', 'DESC']],
  });

  res.json({
    success: true,
    data: deposits,
  });
});

const getDepositById = asyncHandler(async (req, res) => {
  const deposit = await Deposit.findByPk(req.params.id, {
    include: [
      { model: User, as: 'nasabah', attributes: ['id', 'name', 'email', 'phone'] },
      { model: User, as: 'petugas', attributes: ['id', 'name', 'email'] },
      { model: BankSampah, as: 'bankSampah', attributes: ['id', 'name', 'address'] },
      {
        model: DepositDetail,
        as: 'details',
        include: [{ model: WasteType, as: 'wasteType', attributes: ['id', 'name', 'unit'] }],
      },
    ],
  });

  if (!deposit) {
    throw new AppError(404, 'Data setoran tidak ditemukan');
  }

  if (req.user.role === 'nasabah' && Number(deposit.nasabah_id) !== Number(req.user.id)) {
    throw new AppError(403, 'Anda tidak berhak melihat transaksi setoran ini');
  }

  res.json({
    success: true,
    data: deposit,
  });
});

const createDeposit = asyncHandler(async (req, res) => {
  const { nasabah_id, bank_sampah_id, notes, items } = req.body;
  const targetBankId = bank_sampah_id || req.user.bank_sampah_id;

  if (!targetBankId) {
    throw new AppError(400, 'bank_sampah_id wajib diisi');
  }

  const nasabah = await User.findByPk(nasabah_id, {
    include: [{ model: Role, as: 'role', attributes: ['name'] }],
  });
  if (!nasabah || !nasabah.is_active || nasabah.role.name !== 'nasabah') {
    throw new AppError(400, 'Nasabah tidak ditemukan atau tidak valid');
  }

  const bank = await BankSampah.findByPk(targetBankId);
  if (!bank || !bank.is_active) {
    throw new AppError(400, 'Lokasi bank sampah tidak ditemukan atau tidak aktif');
  }

  const wasteTypeIds = [...new Set(items.map((item) => Number(item.waste_type_id)))];
  const wasteTypes = await WasteType.findAll({
    where: { id: wasteTypeIds, is_active: true },
  });

  const wasteTypeMap = new Map(wasteTypes.map((wt) => [wt.id, wt]));
  for (const id of wasteTypeIds) {
    if (!wasteTypeMap.has(id)) {
      throw new AppError(400, `Jenis sampah dengan id ${id} tidak ditemukan atau tidak aktif`);
    }
  }

  const result = await sequelize.transaction(async (t) => {
    let totalWeightKg = 0;
    let totalAmount = 0;
    let totalPoints = 0;

    const preparedDetails = items.map((item) => {
      const wt = wasteTypeMap.get(Number(item.waste_type_id));
      const weightKg = Number(item.weight_kg);
      const pricePerKg = Number(wt.price_per_kg);
      const pointsPerKg = Number(wt.points_per_kg);

      const subtotalAmount = Number((weightKg * pricePerKg).toFixed(2));
      const subtotalPoints = Math.round(weightKg * pointsPerKg);

      totalWeightKg += weightKg;
      totalAmount += subtotalAmount;
      totalPoints += subtotalPoints;

      return {
        waste_type_id: wt.id,
        weight_kg: weightKg.toFixed(2),
        price_per_kg_snapshot: pricePerKg.toFixed(2),
        points_per_kg_snapshot: pointsPerKg,
        subtotal_amount: subtotalAmount.toFixed(2),
        subtotal_points: subtotalPoints,
      };
    });

    const deposit = await Deposit.create(
      {
        nasabah_id,
        petugas_id: req.user.id,
        bank_sampah_id: targetBankId,
        deposit_code: generateDepositCode(),
        total_weight_kg: totalWeightKg.toFixed(2),
        total_amount: totalAmount.toFixed(2),
        total_points: totalPoints,
        notes: notes || null,
        deposited_at: new Date(),
      },
      { transaction: t }
    );

    await DepositDetail.bulkCreate(
      preparedDetails.map((d) => ({ ...d, deposit_id: deposit.id })),
      { transaction: t }
    );

    let wallet = await Wallet.findOne({
      where: { user_id: nasabah_id },
      lock: t.LOCK.UPDATE,
      transaction: t,
    });

    if (!wallet) {
      wallet = await Wallet.create(
        { user_id: nasabah_id, balance: 0.0, points_balance: 0 },
        { transaction: t }
      );
    }

    const newBalance = Number((Number(wallet.balance) + totalAmount).toFixed(2));
    const newPoints = Number(wallet.points_balance) + totalPoints;

    await wallet.update(
      {
        balance: newBalance.toFixed(2),
        points_balance: newPoints,
      },
      { transaction: t }
    );

    await WalletTransaction.create(
      {
        wallet_id: wallet.id,
        transaction_type: 'deposit_credit',
        reference_type: 'deposit',
        reference_id: deposit.id,
        amount_delta: totalAmount.toFixed(2),
        points_delta: totalPoints,
        balance_after: newBalance.toFixed(2),
        points_after: newPoints,
        description: `Kredit setoran ${deposit.deposit_code}`,
      },
      { transaction: t }
    );

    return { deposit, wallet };
  });

  const fullDeposit = await Deposit.findByPk(result.deposit.id, {
    include: [
      { model: User, as: 'nasabah', attributes: ['id', 'name', 'email'] },
      { model: User, as: 'petugas', attributes: ['id', 'name', 'email'] },
      { model: BankSampah, as: 'bankSampah', attributes: ['id', 'name'] },
      {
        model: DepositDetail,
        as: 'details',
        include: [{ model: WasteType, as: 'wasteType', attributes: ['id', 'name', 'unit'] }],
      },
    ],
  });

  res.status(201).json({
    success: true,
    message: 'Setoran sampah berhasil dicatat dan saldo nasabah telah diperbarui',
    data: {
      deposit: fullDeposit,
      wallet: {
        balance: result.wallet.balance,
        points_balance: result.wallet.points_balance,
      },
    },
  });
});

module.exports = {
  listDeposits,
  getDepositById,
  createDeposit,
};
