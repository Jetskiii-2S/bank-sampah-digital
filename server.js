const config = require('./config');
const app = require('./app');
const { sequelize } = require('./models');

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Koneksi database MySQL berhasil.');

    app.listen(config.port, () => {
      console.log(`Server Bank Sampah Digital berjalan di http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('Gagal memulai server:', error.message);
    process.exit(1);
  }
};

startServer();
