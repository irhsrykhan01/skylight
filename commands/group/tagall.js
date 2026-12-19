export default {
  name: 'tagall',
  alias: ['everyone', 'absen'],
  category: 'group',
  desc: 'Mention seluruh anggota grup dengan daftar nama.',
  groupOnly: true,
  adminOnly: true,
  cooldown: 10,
  async execute(m, { sock, args }) {
    const metadata = await sock.groupMetadata(m.from);
    const participants = metadata.participants || [];
    if (participants.length === 0) return m.reply('Daftar anggota grup tidak tersedia.');

    const announcement = args.join(' ').trim() || 'Perhatian seluruh anggota grup.';
    const mentions = participants.map(participant => participant.id || participant.jid).filter(Boolean);
    const lines = mentions.map((jid, index) => `${index + 1}. @${jid.split('@')[0]}`);

    return sock.sendMessage(m.from, {
      text: `📢 *TAG ALL*\n\n${announcement}\n\n${lines.join('\n')}`,
      mentions
    }, { quoted: m.raw });
  }
};
