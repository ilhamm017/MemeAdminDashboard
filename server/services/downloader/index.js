const { downloadDirect, isDirectFile } = require('./direct');
const { downloadWithYtdlp } = require('./social');
const { scrapeOgImage } = require('./scraper');

/**
 * Fungsi Utama Download Media.
 * Menentukan metode download terbaik berdasarkan URL.
 * 
 * Strategi:
 * 1. Cek jika URL adalah file langsung -> downloadDirect()
 * 2. Coba pakai yt-dlp untuk Sosmed -> downloadWithYtdlp()
 * 3. Jika gagal, coba scrape gambar (OG Image) -> scrapeOgImage()
 */
async function downloadMedia(url) {
    // 1. Coba Download Langsung (Paling cepat)
    if (isDirectFile(url)) {
        console.log('[Downloader] Mencoba download langsung...');
        return await downloadDirect(url);
    }

    // 2. Coba yt-dlp (Untuk Sosmed: FB, IG, Twitter, TikTok, YT)
    try {
        console.log('[Downloader] Mencoba download via yt-dlp...');
        return await downloadWithYtdlp(url);
    } catch (err) {
        console.warn('[Downloader] yt-dlp gagal, mencoba fallback:', err.message);
    }

    // 3. Fallback: Scrape OpenGraph Image
    try {
        console.log('[Downloader] Mencoba fallback scraping gambar...');
        return await scrapeOgImage(url);
    } catch (err) {
        throw new Error('Semua metode download gagal. Pastikan link valid. ' + err.message);
    }
}

module.exports = { downloadMedia };
