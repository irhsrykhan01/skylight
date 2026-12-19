import fs from 'fs';
import path from 'path';

export function normalizePluginName(name) {
  return String(name || '').toLowerCase().replace(/[\s_-]+/g, '');
}

class Database {
  constructor() {
    this.filepath = path.resolve('./database.json');
    this.data = { groups: {}, users: {} };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filepath)) {
        const parsed = JSON.parse(fs.readFileSync(this.filepath, 'utf8'));
        this.data = {
          groups: parsed?.groups && typeof parsed.groups === 'object' ? parsed.groups : {},
          users: parsed?.users && typeof parsed.users === 'object' ? parsed.users : {}
        };

        // Migrasi key lama: anti-link, antilink, anti_link menjadi satu key.
        for (const group of Object.values(this.data.groups)) {
          if (!group || typeof group !== 'object') continue;
          const plugins = group.plugins && typeof group.plugins === 'object' ? group.plugins : {};
          const normalized = {};
          for (const [name, enabled] of Object.entries(plugins)) {
            const key = normalizePluginName(name);
            if (key) normalized[key] = Boolean(enabled) || Boolean(normalized[key]);
          }
          group.plugins = normalized;
        }
        this.save();
      } else {
        this.save();
      }
    } catch (err) {
      console.error('Database tidak dapat dibaca; memakai database kosong:', err.message);
      this.data = { groups: {}, users: {} };
    }
  }

  save() {
    try {
      fs.mkdirSync(path.dirname(this.filepath), { recursive: true });
      const temporaryPath = `${this.filepath}.tmp`;
      fs.writeFileSync(temporaryPath, JSON.stringify(this.data, null, 2), 'utf8');
      fs.renameSync(temporaryPath, this.filepath);
    } catch (err) {
      console.error('Gagal menyimpan database lokal:', err);
    }
  }

  getGroup(jid) {
    if (!this.data.groups[jid]) {
      this.data.groups[jid] = { plugins: {} };
      this.save();
    }
    if (!this.data.groups[jid].plugins || typeof this.data.groups[jid].plugins !== 'object') {
      this.data.groups[jid].plugins = {};
    }
    return this.data.groups[jid];
  }

  setGroupPlugin(jid, pluginName, status) {
    const key = normalizePluginName(pluginName);
    if (!jid || !key) throw new TypeError('JID grup dan nama plugin wajib diisi.');
    const group = this.getGroup(jid);
    group.plugins[key] = Boolean(status);
    this.save();
  }

  isPluginEnabled(jid, pluginName) {
    const key = normalizePluginName(pluginName);
    if (!jid || !key) return false;
    const group = this.getGroup(jid);
    return group.plugins[key] === true;
  }
}

export default new Database();
