import config from '../../config.js';
import { decodeJid, getGroupAdmins } from '../../lib/utils.js';

function getOwnerNumbers() {
  return (Array.isArray(config.owner) ? config.owner : [])
    .map(number => String(number).replace(/[^0-9]/g, ''))
    .filter(Boolean);
}

export function isOwner(jid) {
  const senderNumber = decodeJid(jid || '')?.split('@')[0]?.replace(/[^0-9]/g, '');
  return Boolean(senderNumber && getOwnerNumbers().includes(senderNumber));
}

/**
 * Memeriksa hak akses pengguna terhadap command.
 * Admin-only selalu membutuhkan konteks grup; owner tetap dapat melewati
 * pemeriksaan admin grup, tetapi tidak melewati flag groupOnly/privateOnly.
 */
export async function checkPermissions(m, { sock, commandObj }) {
  if (!commandObj) return true;

  if (commandObj.ownerOnly && !isOwner(m.sender)) {
    await m.reply('*⚠️ [AKSES DITOLAK] ⚠️*\nPerintah ini hanya dapat dijalankan oleh Owner Bot.');
    return false;
  }

  if (commandObj.groupOnly && !m.isGroup) {
    await m.reply('*⚠️ [AKSES DITOLAK] ⚠️*\nPerintah ini hanya dapat digunakan di dalam grup.');
    return false;
  }

  if (commandObj.privateOnly && m.isGroup) {
    await m.reply('*⚠️ [AKSES DITOLAK] ⚠️*\nPerintah ini hanya dapat digunakan melalui Chat Pribadi (PC).');
    return false;
  }

  if (commandObj.adminOnly) {
    if (!m.isGroup) {
      await m.reply('*⚠️ [AKSES DITOLAK] ⚠️*\nPerintah admin hanya dapat digunakan di dalam grup.');
      return false;
    }

    if (!isOwner(m.sender)) {
      const admins = await getGroupAdmins(sock, m.from);
      const senderJid = decodeJid(m.sender);
      if (!admins.includes(senderJid)) {
        await m.reply('*⚠️ [AKSES DITOLAK] ⚠️*\nPerintah ini hanya dapat digunakan oleh Admin Grup.');
        return false;
      }
    }
  }

  return true;
}
