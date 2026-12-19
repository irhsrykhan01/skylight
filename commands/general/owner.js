import config from '../../config.js';

export default {
  name: 'owner',
  alias: ['creator'],
  category: 'general',
  desc: 'Menampilkan kontak owner bot.',
  cooldown: 5,
  async execute(m) {
    const owners = Array.isArray(config.owner) ? config.owner : [];
    if (owners.length === 0) {
      return m.reply('Nomor owner belum dikonfigurasi. Atur OWNER_NUMBERS pada environment hosting.');
    }

    const lines = owners.map((number, index) =>
      `${index + 1}. https://wa.me/${number}`
    );
    return m.reply(`*👤 KONTAK OWNER ${config.botName.toUpperCase()}*\n\n${lines.join('\n')}\n\nSilakan hubungi owner melalui tautan di atas.`);
  }
};
