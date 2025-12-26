const { getAll, getById } = require('./read');
const { create, update, remove } = require('./write');
const { retry } = require('./action');

/**
 * Agregator Service Meme
 * Menggabungkan semua fungsi CRUD dari sub-modul.
 */
module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: remove, // Alias 'remove' menjadi 'delete' agar konsisten dengan controller
    retry
};
