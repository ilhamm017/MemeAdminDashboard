const Meme = require('../../models/meme');
const { downloadMedia } = require('../downloader');

/**
 * Service untuk aksi khusus (Special Actions)
 */

// Retry download
async function retry(id) {
    const meme = await Meme.findByPk(id);
    if (!meme) throw new Error('Meme tidak ditemukan');

    // Reset status
    await meme.update({ downloadStatus: 'In Progress', errorMessage: null });

    // Trigger download ulang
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

    return true;
}

module.exports = { retry };
