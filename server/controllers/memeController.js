const Meme = require('../models/meme');
const { downloadMedia } = require('../services/downloader');
const { Op } = require('sequelize');
const path = require('path');
const memeService = require('../services/memes'); // Import dari folder baru

// Mengambil semua meme
exports.getAllMemes = async (req, res) => {
    try {
        const memes = await memeService.getAll(req.query);
        res.json(memes);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};

// Membuat item meme baru
exports.createMeme = async (req, res) => {
    try {
        const meme = await memeService.create(req.body);
        res.json(meme);
    } catch (e) {
        if (e.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'URL sudah terdaftar dalam library.' });
        }
        res.status(500).json({ error: e.message });
    }
};

// Update meme yang sudah ada
exports.updateMeme = async (req, res) => {
    try {
        const meme = await memeService.update(req.params.id, req.body);
        res.json(meme);
    } catch (e) {
        if (e.message === 'Meme tidak ditemukan') {
            return res.status(404).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
};

// Menghapus meme
exports.deleteMeme = async (req, res) => {
    try {
        await memeService.delete(req.params.id);
        res.json({ success: true });
    } catch (e) {
        if (e.message === 'Meme tidak ditemukan') {
            return res.status(404).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
};

// Mencoba ulang download (Retry)
exports.retryDownload = async (req, res) => {
    try {
        await memeService.retry(req.params.id);
        res.json({ success: true, message: 'Proses retry dimulai' });
    } catch (e) {
        if (e.message === 'Meme tidak ditemukan') {
            return res.status(404).json({ error: e.message });
        }
        res.status(500).json({ error: e.message });
    }
};

// Upload file manual
exports.uploadFile = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Tidak ada file yang diunggah' });
    }
    res.json({
        filename: req.file.filename,
        localPath: `/storage/${req.file.filename}`
    });
};
