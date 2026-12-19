// Compatibility exports. Keep one HTTP implementation to prevent endpoint,
// retry, timeout, and response-normalization behavior from drifting.
export { downloaderService, handleDownloaderError } from '../../lib/downloader.js';
