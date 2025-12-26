const axios = require('axios');
const { downloadDirect } = require('./direct');

/**
 * Mencoba mengambil gambar thumbnail (OpenGraph Image) dari URL
 * sebagai fallback jika download video gagal.
 */
async function scrapeOgImage(url) {
    let cheerio;
    try {
        cheerio = require('cheerio');
    } catch (e) {
        throw new Error('Modul cheerio tidak ditemukan. Mohon install untuk fitur fallback scraping.');
    }

    try {
        const { data } = await axios.get(url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' }
        });
        const $ = cheerio.load(data);

        // Cari tag meta og:image
        const ogImage = $('meta[property="og:image"]').attr('content');

        if (ogImage) {
            console.log('Menemukan OpenGraph Image:', ogImage);
            return await downloadDirect(ogImage);
        }
        throw new Error('Tidak ada og:image ditemukan.');
    } catch (error) {
        throw new Error(`Gagal scraping: ${error.message}`);
    }
}

module.exports = { scrapeOgImage };
