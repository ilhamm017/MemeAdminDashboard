const Meme = require('../../models/meme');
const { downloadMedia } = require('../downloader'); // Import dari folder sibling

/**
 * Service untuk mengubah data (Write Operations: Create, Update, Delete)
 */

// Buat item baru
async function create(data) {
    // Simpan data ke DB
    const meme = await Meme.create(data);

    // Logic tambahan: Trigger download jika URL valid & belum ada file lokal
    if (meme.sourceUrl && !meme.localPath && meme.sourceUrl.startsWith('http')) {
        // Proses asinkron di background
        downloadMedia(meme.sourceUrl)
            .then(result => {
                meme.update({
                    localPath: result.localPath,
                    downloadStatus: 'Success'
                });
            })
            .catch(err => {
                meme.update({
                    downloadStatus: 'Failed',
                    errorMessage: err.message
                });
            });
    }

    return meme;
}

// Update item
async function update(id, data) {
    const meme = await Meme.findByPk(id);
    if (!meme) throw new Error('Meme tidak ditemukan');

    return await meme.update(data);
}

// Hapus item
async function remove(id) {
    const meme = await Meme.findByPk(id);
    if (!meme) throw new Error('Meme tidak ditemukan');

    return await meme.destroy();
}

module.exports = { create, update, remove };
