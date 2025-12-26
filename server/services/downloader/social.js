const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const STORAGE_DIR = path.join(__dirname, '../../storage');

/**
 * Mendownload video dari media sosial menggunakan yt-dlp.
 * Mendukung Facebook, Instagram, YouTube, TikTok, Twitter/X.
 */
async function downloadWithYtdlp(url) {
    let youtubedl;
    try {
        // Lazy load library agar tidak error jika belum terinstall dependency-nya
        youtubedl = require('youtube-dl-exec');
    } catch (e) {
        throw new Error('Modul youtube-dl-exec tidak ditemukan. Mohon install untuk fitur download sosial media.');
    }

    // Buat ID unik untuk nama file sementara
    const id = crypto.randomUUID();
    const outputTemplate = path.join(STORAGE_DIR, `${id}.%(ext)s`);

    try {
        await youtubedl(url, {
            output: outputTemplate,
            noCheckCertificates: true,
            noWarnings: true,
            preferFreeFormats: true,
            addHeader: ['referer:twitter.com']
        });

        // Cari file yang baru saja dibuat oleh yt-dlp
        const files = fs.readdirSync(STORAGE_DIR);
        const createdFile = files.find(f => f.startsWith(id));

        if (!createdFile) throw new Error('File tidak ditemukan setelah proses download.');

        const ext = path.extname(createdFile);
        const mimetype = ext === '.mp4' || ext === '.webm' || ext === '.mov' ? 'video/mp4' : 'image/jpeg';

        return {
            filename: createdFile,
            localPath: `/storage/${createdFile}`,
            mimetype: mimetype
        };
    } catch (error) {
        throw new Error(`Error yt-dlp: ${error.message}`);
    }
}

module.exports = { downloadWithYtdlp };
