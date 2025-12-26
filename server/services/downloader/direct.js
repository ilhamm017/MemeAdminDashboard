const fs = require('fs');
const path = require('path');
const axios = require('axios');
const crypto = require('crypto');

// Tentukan lokasi penyimpanan
const STORAGE_DIR = path.join(__dirname, '../../storage');
if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
}

/**
 * Mendownload file secara langsung dari URL.
 * Digunakan untuk gambar atau video yang URL-nya berakhiran ekstensi file.
 */
async function downloadDirect(url) {
    try {
        const response = await axios({
            method: 'GET',
            url: url,
            responseType: 'stream'
        });

        const contentType = response.headers['content-type'];
        let ext = '.jpg';
        if (contentType) {
            if (contentType.includes('video/')) ext = '.mp4';
            else if (contentType.includes('image/png')) ext = '.png';
            else if (contentType.includes('image/gif')) ext = '.gif';
            else if (contentType.includes('image/webp')) ext = '.webp';
        }

        const filename = `${crypto.randomUUID()}${ext}`;
        const filePath = path.join(STORAGE_DIR, filename);
        const writer = fs.createWriteStream(filePath);

        response.data.pipe(writer);

        return new Promise((resolve, reject) => {
            writer.on('finish', () => resolve({
                filename,
                localPath: `/storage/${filename}`, // Path relatif untuk frontend
                mimetype: contentType
            }));
            writer.on('error', reject);
        });
    } catch (error) {
        throw new Error(`Gagal download langsung: ${error.message}`);
    }
}

/**
 * Cek apakah URL mengarah ke file langsung berdasarkan ekstensi.
 */
function isDirectFile(url) {
    return /\.(jpg|jpeg|png|gif|webp|mp4|webm|mov)$/i.test(url.split('?')[0]);
}

module.exports = { downloadDirect, isDirectFile };
