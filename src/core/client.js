import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  Browsers
} from '@whiskeysockets/baileys';
import pino from 'pino';
import fs from 'fs';
import path from 'path';
import qrcode from 'qrcode-terminal';
import pc from 'picocolors';
import config from '../../config.js';
import { logger } from './logger.js';
import loader from './loader.js';
import { checkUpdates } from './updater.js';

class SkyLightClient {
  constructor() {
    this.sock = null;
    this.sessionPath = path.resolve('./session');
    this.pairingCodeRequested = false;
    this.reconnectTimer = null;
    this.isStarting = false;
  }

  async start() {
    if (this.isStarting) {
      logger.warn('Inisialisasi client masih berjalan; percobaan duplikat dilewati.');
      return;
    }

    this.isStarting = true;

    try {
      const { state, saveCreds } = await useMultiFileAuthState(this.sessionPath);
      const pairingEnabled = config.pairing.enabled;
      const phoneNumber = config.pairing.phoneNumber;

      logger.info(`Login Mode: ${pairingEnabled ? 'PAIRING CODE' : 'QR CODE'}`);

      if (pairingEnabled && !state.creds.registered && !/^\d{8,15}$/.test(phoneNumber)) {
        logger.error(
          'PAIRING CODE aktif, tetapi PAIRING_PHONE_NUMBER kosong/tidak valid. Isi nomor dengan kode negara dan angka saja (contoh format: 628xxxxxxxxxx).'
        );
        return;
      }

      await loader.loadCommands();
      await loader.loadPlugins();
      await checkUpdates();

      let version = [2, 3000, 1035194821];
      try {
        const latestVersion = await fetchLatestBaileysVersion();
        if (latestVersion && latestVersion.version) {
          version = latestVersion.version;
          logger.info(`Menggunakan versi WhatsApp Protocol: ${version.join('.')}`);
        }
      } catch {
        logger.warn('Gagal mengambil versi Baileys terbaru secara dinamis, menggunakan fallback.');
      }

      const socket = makeWASocket({
        auth: state,
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: Browsers.macOS('Desktop'),
        markOnlineOnConnect: true
      });

      this.sock = socket;
      this.pairingCodeRequested = false;

      await loader.loadEvents(socket);
      socket.ev.on('creds.update', saveCreds);

      socket.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr && !pairingEnabled) {
          logger.info('QR Code dideteksi. Silakan pindai menggunakan aplikasi WhatsApp Anda:');
          qrcode.generate(qr, { small: true });
        }

        // Baileys emits a QR update as the signal that the socket is ready
        // for requestPairingCode. In pairing mode, do not render that QR.
        if (qr && pairingEnabled && !state.creds.registered && !this.pairingCodeRequested) {
          this.pairingCodeRequested = true;

          setTimeout(async () => {
            try {
              if (this.sock !== socket) return;

              logger.info('Meminta Pairing Code dari server WhatsApp...');
              const code = await socket.requestPairingCode(phoneNumber);
              const formattedCode = code?.match(/.{1,4}/g)?.join('-') || code;

              console.log(pc.gray('─'.repeat(55)));
              logger.success(`Pairing Code Anda: ${pc.bold(pc.yellow(formattedCode))}`);
              logger.info('Buka WhatsApp > Perangkat Tertaut > Tautkan Perangkat > Tautkan dengan nomor telepon saja.');
              console.log(pc.gray('─'.repeat(55)));
            } catch (error) {
              logger.error('Gagal meminta Pairing Code dari server WhatsApp:', error);
              this.pairingCodeRequested = false;
            }
          }, 2500);
        }

        if (connection === 'connecting') {
          logger.info('Mencoba menyambungkan ke server WhatsApp...');
        } else if (connection === 'open') {
          logger.success('SkyLight telah berhasil terhubung ke WhatsApp!');
          logger.info(`Akun terhubung: ${socket.user.name || 'Bot'} (${socket.user.id.split(':')[0]})`);
          this.pairingCodeRequested = false;
        } else if (connection === 'close') {
          const statusCode = lastDisconnect?.error?.output?.statusCode || lastDisconnect?.error?.code;
          const reason = lastDisconnect?.error?.message || 'Tidak diketahui';

          logger.warn(`Koneksi terputus. Status Code: ${statusCode} | Alasan: ${reason}`);

          if (statusCode === DisconnectReason.loggedOut) {
            logger.error('Sesi telah dinonaktifkan (Logged Out). Menghapus folder sesi...');
            fs.rmSync(this.sessionPath, { recursive: true, force: true });
            logger.info('Folder sesi berhasil dibersihkan. Silakan jalankan ulang bot untuk masuk kembali.');
            process.exit(0);
          } else {
            this.scheduleReconnect();
          }
        }
      });
    } catch (error) {
      logger.error('Terjadi kegagalan saat inisialisasi client:', error);
      this.scheduleReconnect();
    } finally {
      this.isStarting = false;
    }
  }

  scheduleReconnect() {
    if (this.reconnectTimer) return;

    logger.info('Mencoba menyambungkan kembali dalam 5 detik...');
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.start();
    }, 5000);
  }

  handleCrash() {
    this.scheduleReconnect();
  }
}

export default new SkyLightClient();
