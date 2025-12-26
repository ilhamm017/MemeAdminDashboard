const { Sequelize } = require('sequelize');
const path = require('path');

// Inisialisasi koneksi database SQLite
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../database.sqlite'),
    logging: false // Matikan log query SQL agar terminal bersih
});

module.exports = sequelize;
