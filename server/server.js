const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/database');
const memeRoutes = require('./routes/memeRoutes');

const app = express();
const PORT = 3000;

// Middleware Global
app.use(cors());
app.use(express.json());

// Serve Static Files (Frontend & Storage)
app.use(express.static(path.join(__dirname, '../client')));
app.use('/storage', express.static(path.join(__dirname, 'storage')));

// Gunakan Routes API
app.use('/api', memeRoutes);

// Jalankan Server setelah koneksi DB berhasil
sequelize.sync().then(() => {
  console.log('Database terhubung.');
  app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Gagal koneksi database:', err);
});
