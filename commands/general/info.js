import config from '../../config.js';
import loader from '../../src/core/loader.js';
import { formatRuntime } from '../../lib/utils.js';

export default {
  name: 'info',
  alias: ['botinfo'],
  category: 'general',
  desc: 'Menampilkan informasi SkyLight.',
  cooldown: 3,
  async execute(m) {
    const runtime = formatRuntime(process.uptime());
    const memoryMb = (process.memoryUsage().rss / 1024 / 1024).toFixed(1);
    const text = [
      `*🤖 ${config.botName}*`,
      '',
      'Bot WhatsApp modular berbasis Node.js dan Baileys.',
      '',
      `• Versi: ${config.version}`,
      `• Runtime: ${runtime}`,
      `• Memory: ${memoryMb} MB`,
      `• Commands: ${loader.commands.size}`,
      `• Plugins: ${loader.plugins.size}`,
      '',
      'Gunakan .menu untuk melihat daftar command.'
    ].join('\n');
    return m.reply(text);
  }
};
