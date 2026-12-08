const sequelize = require('../config/database');
const Role = require('./Role');
const BankSampah = require('./BankSampah');
const User = require('./User');
const WasteCategory = require('./WasteCategory');
const WasteType = require('./WasteType');
const Deposit = require('./Deposit');
const DepositDetail = require('./DepositDetail');
const Wallet = require('./Wallet');
const WalletTransaction = require('./WalletTransaction');
const Withdrawal = require('./Withdrawal');
const Reward = require('./Reward');
const Redemption = require('./Redemption');

// Role <-> User (1:N)
Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });
User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });

// BankSampah <-> User (1:N)
BankSampah.hasMany(User, { foreignKey: 'bank_sampah_id', as: 'users' });
User.belongsTo(BankSampah, { foreignKey: 'bank_sampah_id', as: 'bankSampah' });

// WasteCategory <-> WasteType (1:N)
WasteCategory.hasMany(WasteType, { foreignKey: 'category_id', as: 'wasteTypes' });
WasteType.belongsTo(WasteCategory, { foreignKey: 'category_id', as: 'category' });

// User <-> Deposit (1:N nasabah & 1:N petugas)
User.hasMany(Deposit, { foreignKey: 'nasabah_id', as: 'nasabahDeposits' });
Deposit.belongsTo(User, { foreignKey: 'nasabah_id', as: 'nasabah' });

User.hasMany(Deposit, { foreignKey: 'petugas_id', as: 'petugasDeposits' });
Deposit.belongsTo(User, { foreignKey: 'petugas_id', as: 'petugas' });

// BankSampah <-> Deposit (1:N)
BankSampah.hasMany(Deposit, { foreignKey: 'bank_sampah_id', as: 'deposits' });
Deposit.belongsTo(BankSampah, { foreignKey: 'bank_sampah_id', as: 'bankSampah' });

// Deposit <-> DepositDetail (1:N)
Deposit.hasMany(DepositDetail, { foreignKey: 'deposit_id', as: 'details' });
DepositDetail.belongsTo(Deposit, { foreignKey: 'deposit_id', as: 'deposit' });

// WasteType <-> DepositDetail (1:N)
WasteType.hasMany(DepositDetail, { foreignKey: 'waste_type_id', as: 'depositDetails' });
DepositDetail.belongsTo(WasteType, { foreignKey: 'waste_type_id', as: 'wasteType' });

// User <-> Wallet (1:1)
User.hasOne(Wallet, { foreignKey: 'user_id', as: 'wallet' });
Wallet.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Wallet <-> WalletTransaction (1:N)
Wallet.hasMany(WalletTransaction, { foreignKey: 'wallet_id', as: 'transactions' });
WalletTransaction.belongsTo(Wallet, { foreignKey: 'wallet_id', as: 'wallet' });

// User <-> Withdrawal (1:N pemohon & 1:N pemroses)
User.hasMany(Withdrawal, { foreignKey: 'user_id', as: 'withdrawals' });
Withdrawal.belongsTo(User, { foreignKey: 'user_id', as: 'nasabah' });

User.hasMany(Withdrawal, { foreignKey: 'processed_by', as: 'processedWithdrawals' });
Withdrawal.belongsTo(User, { foreignKey: 'processed_by', as: 'processor' });

// BankSampah <-> Withdrawal (1:N)
BankSampah.hasMany(Withdrawal, { foreignKey: 'bank_sampah_id', as: 'withdrawals' });
Withdrawal.belongsTo(BankSampah, { foreignKey: 'bank_sampah_id', as: 'bankSampah' });

// User <-> Redemption (1:N penukar & 1:N pemroses)
User.hasMany(Redemption, { foreignKey: 'user_id', as: 'redemptions' });
Redemption.belongsTo(User, { foreignKey: 'user_id', as: 'nasabah' });

User.hasMany(Redemption, { foreignKey: 'processed_by', as: 'processedRedemptions' });
Redemption.belongsTo(User, { foreignKey: 'processed_by', as: 'processor' });

// Reward <-> Redemption (1:N)
Reward.hasMany(Redemption, { foreignKey: 'reward_id', as: 'redemptions' });
Redemption.belongsTo(Reward, { foreignKey: 'reward_id', as: 'reward' });

// BankSampah <-> Redemption (1:N)
BankSampah.hasMany(Redemption, { foreignKey: 'bank_sampah_id', as: 'redemptions' });
Redemption.belongsTo(BankSampah, { foreignKey: 'bank_sampah_id', as: 'bankSampah' });

module.exports = {
  sequelize,
  Role,
  BankSampah,
  User,
  WasteCategory,
  WasteType,
  Deposit,
  DepositDetail,
  Wallet,
  WalletTransaction,
  Withdrawal,
  Reward,
  Redemption,
};
