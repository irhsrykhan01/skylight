export default {
  name: 'base64',
  alias: ['b64'],
  category: 'tools',
  desc: 'Encode atau decode teks Base64.',
  cooldown: 2,
  async execute(m, { args }) {
    const action = (args[0] || 'encode').toLowerCase();
    const input = args.slice(1).join(' ');
    if (!input) {
      return m.reply('Format:\n.base64 encode <teks>\n.base64 decode <base64>');
    }

    if (action === 'encode' || action === 'enc') {
      const encoded = Buffer.from(input, 'utf8').toString('base64');
      return m.reply(`*BASE64 ENCODE*\n\n${encoded}`);
    }

    if (action === 'decode' || action === 'dec') {
      const normalized = input.replace(/\s+/g, '');
      if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(normalized)) {
        return m.reply('Input bukan string Base64 yang valid.');
      }
      const decoded = Buffer.from(normalized, 'base64').toString('utf8');
      return m.reply(`*BASE64 DECODE*\n\n${decoded || '(hasil kosong)'}`);
    }

    return m.reply('Aksi tidak dikenal. Gunakan encode atau decode.');
  }
};
