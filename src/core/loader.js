import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import { logger } from './logger.js';

const createHookRegistry = () => ({
  beforeMessage: [],
  afterMessage: [],
  beforeCommand: [],
  afterCommand: [],
  beforeDownload: [],
  afterDownload: [],
  onDownloadError: []
});

class Loader {
  constructor() {
    this.commands = new Map();
    this.aliases = new Map();
    this.plugins = new Map();
    this.events = new Map();
    this.hooks = createHookRegistry();
  }

  getFiles(dir) {
    if (!fs.existsSync(dir)) return [];
    const files = [];
    const scan = currentDir => {
      for (const item of fs.readdirSync(currentDir, { withFileTypes: true })) {
        const fullPath = path.join(currentDir, item.name);
        if (item.isDirectory()) scan(fullPath);
        else if (item.isFile() && item.name.endsWith('.js')) files.push(fullPath);
      }
    };
    scan(dir);
    return files;
  }

  async loadCommands() {
    this.commands.clear();
    this.aliases.clear();
    const files = [...new Set([
      ...this.getFiles('./commands'),
      ...this.getFiles('./group')
    ])];

    for (const file of files) {
      try {
        const fileUrl = `${pathToFileURL(path.resolve(file)).href}?v=${Date.now()}`;
        const module = await import(fileUrl);
        const command = module.default;

        if (!command || typeof command.name !== 'string' || !command.name.trim() || typeof command.execute !== 'function') {
          logger.warn(`File command ${file} tidak mengekspor name dan execute() yang valid.`);
          continue;
        }

        const commandName = command.name.toLowerCase().trim();
        if (this.commands.has(commandName)) {
          logger.warn(`Nama command duplikat "${commandName}" dari ${file}; file dilewati.`);
          continue;
        }

        this.commands.set(commandName, command);
        for (const alias of Array.isArray(command.alias) ? command.alias : []) {
          const normalizedAlias = String(alias).toLowerCase().trim();
          if (!normalizedAlias || normalizedAlias === commandName) continue;
          if (this.commands.has(normalizedAlias) || this.aliases.has(normalizedAlias)) {
            logger.warn(`Alias command duplikat "${normalizedAlias}" dari ${file}; alias dilewati.`);
            continue;
          }
          this.aliases.set(normalizedAlias, commandName);
        }
      } catch (err) {
        logger.error(`Gagal memuat command ${file}:`, err);
      }
    }
    logger.success(`Berhasil memuat ${this.commands.size} command.`);
  }

  async loadPlugins() {
    this.plugins.clear();
    this.hooks = createHookRegistry();

    for (const file of this.getFiles('./plugins')) {
      try {
        const fileUrl = `${pathToFileURL(path.resolve(file)).href}?v=${Date.now()}`;
        const module = await import(fileUrl);
        const plugin = module.default;

        if (!plugin || typeof plugin.name !== 'string' || !plugin.name.trim()) {
          logger.warn(`File plugin ${file} tidak valid.`);
          continue;
        }

        const pluginName = plugin.name.toLowerCase().trim();
        if (this.plugins.has(pluginName)) {
          logger.warn(`Plugin duplikat "${pluginName}" dari ${file}; file dilewati.`);
          continue;
        }
        this.plugins.set(pluginName, plugin);

        for (const [hookName, fn] of Object.entries(plugin.hooks || {})) {
          if (this.hooks[hookName] && typeof fn === 'function') {
            this.hooks[hookName].push({ pluginName, execute: fn });
          }
        }
      } catch (err) {
        logger.error(`Gagal memuat plugin ${file}:`, err);
      }
    }
    logger.success(`Berhasil memuat ${this.plugins.size} plugin.`);
  }

  async loadEvents(sock) {
    this.events.clear();
    for (const file of this.getFiles('./events')) {
      try {
        const fileUrl = `${pathToFileURL(path.resolve(file)).href}?v=${Date.now()}`;
        const module = await import(fileUrl);
        const event = module.default;

        if (!event || typeof event.name !== 'string' || typeof event.execute !== 'function') {
          logger.warn(`File event ${file} tidak valid.`);
          continue;
        }
        if (this.events.has(event.name)) {
          logger.warn(`Event duplikat "${event.name}" dari ${file}; file dilewati.`);
          continue;
        }

        this.events.set(event.name, event);
        sock.ev.on(event.name, (...args) => {
          Promise.resolve(event.execute(sock, ...args)).catch(err => {
            logger.error(`Unhandled error pada event ${event.name}:`, err);
          });
        });
        logger.info(`Memuat event dinamis: [${event.name}] dari ${path.basename(file)}`);
      } catch (err) {
        logger.error(`Gagal memuat event ${file}:`, err);
      }
    }
    logger.success(`Berhasil mendaftarkan ${this.events.size} event dinamis.`);
  }
}

export default new Loader();
