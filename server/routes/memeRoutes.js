const express = require('express');
const router = express.Router();
const memeController = require('../controllers/memeController');
const upload = require('../middleware/upload');

// Definisi Route API

// GET /api/memes - Ambil semua meme
router.get('/memes', memeController.getAllMemes);

// POST /api/memes - Buat meme baru
router.post('/memes', memeController.createMeme);

// PUT /api/memes/:id - Update meme
router.put('/memes/:id', memeController.updateMeme);

// DELETE /api/memes/:id - Hapus meme
router.delete('/memes/:id', memeController.deleteMeme);

// POST /api/memes/:id/retry - Ulangi download
router.post('/memes/:id/retry', memeController.retryDownload);

// POST /api/upload - Upload file manual
router.post('/upload', upload.single('file'), memeController.uploadFile);

module.exports = router;
