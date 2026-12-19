import config from '../config.js';
import loader from '../src/core/loader.js';
import { logger } from '../src/core/logger.js';

const SUPPORTED_PLATFORMS = new Set(['tiktok', 'youtube', 'instagram', 'facebook', 'pinterest']);

async function dispatchHook(hookName, payload) {
  const hooks = loader.hooks[hookName] || [];
  for (const hook of hooks) {
    try {
      if (await hook.execute(payload) === false) return false;
    } catch (err) {
      logger.error(`Error pada Hook [${hookName}]:`, err);
    }
  }
  return true;
}

function parseUrl(value) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    return url;
  } catch {
    return null;
  }
}

function buildApiUrl(platform, sourceUrl) {
  const base = new URL(config.apiBaseUrl);
  const basePath = base.pathname.replace(/\/+$/, '');
  base.pathname = `${basePath}/api/v1/download/${platform}`;
  base.search = '';
  base.searchParams.set('url', sourceUrl);
  return base;
}

export async function handleDownloaderError(m, err) {
  const code = err?.message;
  const messages = {
    INVALID_URL: '⚠️ *Tautan Tidak Valid!* Mohon periksa kembali format tautan yang Anda masukkan.',
    TIMEOUT: '⚠️ *Timeout!* Server downloader terlalu lama merespons. Silakan coba sesaat lagi.',
    SERVER_ERROR: '🔌 *API Offline!* Server downloader sedang mengalami gangguan.',
    API_ERROR: '⚠️ *Permintaan Ditolak!* API menolak tautan tersebut. Pastikan tautan publik dan didukung.',
    INVALID_RESPONSE: '⚠️ *Respons API Tidak Valid!* Konten tidak ditemukan atau format respons berubah.',
    CANCELLED_BY_HOOK: '🛡️ Proses pengunduhan dibatalkan oleh plugin.',
    UNSUPPORTED_PLATFORM: '⚠️ Platform downloader tidak didukung.'
  };
  return m.reply(messages[code] || '❌ Terjadi kesalahan saat mengunduh media.');
}

export const downloaderService = {
  async download(url, platform, retries = 2, timeoutMs = 20000) {
    const sourceUrl = parseUrl(url);
    if (!sourceUrl) throw new Error('INVALID_URL');

    const normalizedPlatform = String(platform || '').toLowerCase();
    if (!SUPPORTED_PLATFORMS.has(normalizedPlatform)) throw new Error('UNSUPPORTED_PLATFORM');

    const maxAttempts = Math.max(1, Math.min(4, Number(retries) || 1));
    const timeout = Math.max(1000, Number(timeoutMs) || 20000);
    const proceed = await dispatchHook('beforeDownload', { url: sourceUrl.href, platform: normalizedPlatform });
    if (!proceed) throw new Error('CANCELLED_BY_HOOK');

    const startedAt = Date.now();
    let lastError;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      try {
        const response = await fetch(buildApiUrl(normalizedPlatform, sourceUrl.href), {
          method: 'GET',
          headers: { accept: 'application/json' },
          signal: controller.signal
        });

        if (!response.ok) {
          const detail = (await response.text().catch(() => '')).slice(0, 500);
          logger.warn(`[Downloader API] HTTP ${response.status}: ${detail || response.statusText}`);
          throw new Error(response.status >= 500 ? 'SERVER_ERROR' : 'API_ERROR');
        }

        const json = await response.json();
        const result = json?.result ?? json?.data;
        if (!json || json.status === false || !result || typeof result !== 'object') {
          throw new Error('INVALID_RESPONSE');
        }

        const duration = Date.now() - startedAt;
        logger.info(`[Downloader] [${normalizedPlatform.toUpperCase()}] [SUCCESS] [${duration}ms]`);
        await dispatchHook('afterDownload', {
          url: sourceUrl.href,
          platform: normalizedPlatform,
          result,
          duration
        });
        return result;
      } catch (err) {
        lastError = err?.name === 'AbortError' ? new Error('TIMEOUT') : err;
        if (lastError.name === 'TypeError') lastError = new Error('SERVER_ERROR');
        logger.warn(`[Downloader] [${normalizedPlatform}] [Percobaan ${attempt}/${maxAttempts}] ${lastError.message}`);

        const retryable = ['TIMEOUT', 'SERVER_ERROR'].includes(lastError.message);
        if (!retryable || attempt === maxAttempts) break;
        await new Promise(resolve => setTimeout(resolve, 500 * attempt));
      } finally {
        clearTimeout(timeoutId);
      }
    }

    await dispatchHook('onDownloadError', {
      url: sourceUrl.href,
      platform: normalizedPlatform,
      error: lastError,
      duration: Date.now() - startedAt
    });
    throw lastError || new Error('SERVER_ERROR');
  }
};
