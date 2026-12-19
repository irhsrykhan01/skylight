export default {
  name: 'groupinfo',
  alias: ['infogrup', 'ginfo'],
  category: 'group',
  desc: 'Menampilkan informasi grup.',
  groupOnly: true,
  cooldown: 5,
  async execute(m, { sock }) {
    const metadata = await sock.groupMetadata(m.from);
    const participants = metadata.participants || [];
    const admins = participants.filter(participant => participant.admin === 'admin' || participant.admin === 'superadmin');
    const owner = metadata.owner ? `@${metadata.owner.split('@')[0]}` : 'Tidak diketahui';
    const subject = metadata.subject || 'Tanpa nama';
    const description = metadata.desc || 'Tidak ada deskripsi';
    const created = metadata.creation ? new Date(metadata.creation * 1000).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : 'Tidak diketahui';

    const text = [
      '*👥 INFORMASI GRUP*',
      '',
      `• Nama: ${subject}`,
      `• ID: ${m.from}`,
      `• Anggota: ${participants.length}`,
      `• Admin: ${admins.length}`,
      `• Owner grup: ${owner}`,
      `• Dibuat: ${created}`,
      '',
      `Deskripsi: ${description}`
    ].join('\n');
    const mentions = metadata.owner ? [metadata.owner] : [];
    return m.reply(text, { mentions });
  }
};
