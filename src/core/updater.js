import { logger } from './logger.js';

export async function checkUpdates() {
  if (process.env.CHECK_UPDATES !== 'true') {
    logger.debug('Pemeriksaan update otomatis dinonaktifkan.');
    return { checked: false, reason: 'disabled' };
  }

  try {
    const response = await fetch('https://api.github.com/repos/irhsrykhan01/skylight/commits/main', {
      headers: { accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);

    const commit = await response.json();
    const shortSha = commit?.sha?.slice(0, 7);
    if (!shortSha) throw new Error('Respons GitHub tidak berisi commit SHA.');

    logger.info(`Commit terbaru Skylight di GitHub: ${shortSha}. Pemeriksaan versi lokal belum dikonfigurasi.`);
    return { checked: true, latestCommit: commit.sha };
  } catch (err) {
    logger.warn(`Pemeriksaan update dilewati: ${err.message}`);
    return { checked: false, reason: err.message };
  }
}
