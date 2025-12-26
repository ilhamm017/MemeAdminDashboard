const Meme = require('../../models/meme');
const { Op } = require('sequelize');

/**
 * Service untuk membaca data (Read Operations)
 */

// Ambil semua data dengan filter dan sorting
async function getAll(params) {
    const { search, status, platform, sort, order } = params;
    let where = {};

    if (status) where.status = status;
    if (platform) where.platform = platform;

    if (search) {
        where[Op.or] = [
            { title: { [Op.like]: `%${search}%` } },
            { sourceUrl: { [Op.like]: `%${search}%` } },
            { notes: { [Op.like]: `%${search}%` } },
            { category: { [Op.like]: `%${search}%` } }
        ];
    }

    let orderClause = [['createdAt', 'DESC']];
    if (sort) {
        const dir = order && order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
        orderClause = [[sort, dir]];
    }

    return await Meme.findAll({ where, order: orderClause });
}

// Ambil satu data berdasarkan ID
async function getById(id) {
    return await Meme.findByPk(id);
}

module.exports = { getAll, getById };
