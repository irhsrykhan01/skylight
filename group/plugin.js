import database, { normalizePluginName } from '../lib/database.js';
import loader from '../src/core/loader.js';

export default {
  name: 'plugin',
  alias: ['pl'],
  category: 'group',
  desc: 'Mengaktifkan atau menonaktifkan plugin grup.',
  groupOnly: true,
  adminOnly: true,
  async execute(m, { args }) {
    const action = args[0]?.toLowerCase();
    const targetPlugin = args[1]?.toLowerCase();

    if (!action || action === 'list') {
      let listMsg = '*🛠️ PENGATURAN PLUGIN GRUP 🛠️*\n\n';
      loader.plugins.forEach(plugin => {
        if (plugin.category === 'group') {
          const status = database.isPluginEnabled(m.from, plugin.name) ? '🟢' : '🔴';
          listMsg += `${status} *${plugin.name}*\n  _${plugin.desc || 'Plugin grup'}_\n\n`;
        }
      });
      listMsg += 'Format penggunaan:\n.plugin enable <nama-plugin>\n.plugin disable <nama-plugin>';
      return m.reply(listMsg);
    }

    if (action === 'enable' || action === 'disable') {
      if (!targetPlugin) return m.reply('Harap masukkan nama plugin yang ingin dikonfigurasi.');

      const normalizedTarget = normalizePluginName(targetPlugin);
      const entry = [...loader.plugins.entries()].find(([name, plugin]) =>
        normalizePluginName(name) === normalizedTarget && plugin.category === 'group'
      );
      if (!entry) {
        return m.reply(`Plugin grup dengan nama "${targetPlugin}" tidak ditemukan.`);
      }

      const [pluginName] = entry;
      const enabled = action === 'enable';
      database.setGroupPlugin(m.from, pluginName, enabled);
      return m.reply(`Berhasil ${enabled ? 'mengaktifkan' : 'menonaktifkan'} plugin *${pluginName}* untuk grup ini.`);
    }

    return m.reply('Aksi tidak valid. Gunakan: .plugin list / enable / disable');
  }
};
