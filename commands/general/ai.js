export default {
  name: 'ai',
  alias: ['gpt', 'skybot'],
  category: 'general',
  desc: 'FAQ sederhana SkyLight; belum terhubung ke model AI.',
  async execute(m, { args }) {
    const query = args.join(' ').trim();
    if (!query) {
      return m.reply('Ketik pertanyaan setelah perintah. Contoh: .ai apa itu SkyLight?');
    }

    const lowerQuery = query.toLowerCase();
    let answer;

    if (lowerQuery.includes('skylight') || lowerQuery.includes('bot')) {
      answer = 'SkyLight adalah framework bot WhatsApp berbasis Node.js ES Modules dan Baileys. Framework ini memisahkan command, event, plugin, dan service agar lebih mudah dirawat.';
    } else if (lowerQuery.includes('prefix') || lowerQuery.includes('awalan')) {
      answer = 'Prefix default SkyLight adalah titik (.). Prefix dapat diubah melalui environment variable PREFIX.';
    } else if (lowerQuery.includes('owner') || lowerQuery.includes('pemilik')) {
      answer = 'Nomor owner dikonfigurasi melalui environment variable OWNER_NUMBERS. Pisahkan beberapa nomor dengan koma dan gunakan kode negara tanpa tanda +.';
    } else {
      answer = 'Fitur ini saat ini hanya menyediakan FAQ dasar dan belum terhubung ke layanan/model AI. Pertanyaan umum tentang SkyLight, prefix, dan konfigurasi owner dapat dijawab oleh command ini.';
    }

    await m.reply(`*ℹ️ SKYLIGHT FAQ*\n\n${answer}`);
  }
};
