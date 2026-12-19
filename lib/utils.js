import { jidDecode } from '@whiskeysockets/baileys';

export async function getGroupAdmins(sock, jid) {
  try {
    const metadata = await sock.groupMetadata(jid);
    return metadata.participants
      .filter(participant => participant.admin === 'admin' || participant.admin === 'superadmin')
      .map(participant => decodeJid(participant.id || participant.jid))
      .filter(Boolean);
  } catch (err) {
    return [];
  }
}

export const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export function formatRuntime(seconds) {
  const totalSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;
  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  if (remainingSeconds || parts.length === 0) parts.push(`${remainingSeconds}s`);
  return parts.join(' ');
}

export function levenshtein(a, b) {
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      matrix[i][j] = b[i - 1] === a[j - 1]
        ? matrix[i - 1][j - 1]
        : Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
    }
  }
  return matrix[b.length][a.length];
}

export function calculateSimilarity(s1, s2) {
  const longerLength = Math.max(s1.length, s2.length);
  if (longerLength === 0) return 1;
  return (longerLength - levenshtein(s1, s2)) / longerLength;
}

export function decodeJid(jid) {
  if (!jid || typeof jid !== 'string') return jid;
  if (!/:\d+@/i.test(jid)) return jid;
  const decoded = jidDecode(jid) || {};
  return decoded.user && decoded.server ? `${decoded.user}@${decoded.server}` : jid;
}

export async function isBotAdmin(sock, groupJid) {
  try {
    const metadata = await sock.groupMetadata(groupJid);
    const botJid = decodeJid(sock.user?.id);
    return metadata.participants.some(participant =>
      decodeJid(participant.id || participant.jid) === botJid &&
      (participant.admin === 'admin' || participant.admin === 'superadmin')
    );
  } catch {
    return false;
  }
}
