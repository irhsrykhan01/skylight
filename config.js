import fs from 'node:fs';
import path from 'node:path';

// Load a local .env file without adding a dependency.
// Pterodactyl/system environment variables always take precedence.
function loadLocalEnv() {
  const envPath = path.resolve(process.cwd(), '.env');

  if (!fs.existsSync(envPath)) return;

  let content;
  try {
    content = fs.readFileSync(envPath, 'utf8').replace(/^\uFEFF/, '');
  } catch {
    return;
  }

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;

    const [, key, rawValue] = match;
    if (process.env[key] !== undefined) continue;

    let value = rawValue.trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'")) ||
      (value.startsWith('`') && value.endsWith('`'))
    ) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, '').trim();
    }

    process.env[key] = value;
  }
}

loadLocalEnv();

const readBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || String(value).trim() === '') {
    return fallback;
  }

  return ['true', '1', 'yes', 'on'].includes(String(value).trim().toLowerCase());
};

const ownerNumbers = (process.env.OWNER_NUMBERS || '')
  .split(',')
  .map(number => number.replace(/[^0-9]/g, ''))
  .filter(Boolean);

const apiBaseUrl = process.env.API_BASE_URL || 'https://skylight-api1.vercel.app/';
const pairingPhoneNumber = (process.env.PAIRING_PHONE_NUMBER || '').replace(/[^0-9]/g, '');

export default {
  botName: process.env.BOT_NAME || 'SkyLight',
  version: '1.0.0',
  owner: ownerNumbers,
  prefix: process.env.PREFIX || '.',
  pairing: {
    enabled: readBoolean(process.env.USE_PAIRING_CODE),
    phoneNumber: pairingPhoneNumber
  },
  timezone: process.env.TZ || 'Asia/Jakarta',
  useInteractiveMenu: !['false', '0', 'no', 'off'].includes(
    String(process.env.USE_INTERACTIVE_MENU || 'true').trim().toLowerCase()
  ),
  apiBaseUrl,
  theme: {
    primary: 'cyan',
    success: 'green',
    warning: 'yellow',
    danger: 'red',
    info: 'blue'
  }
};
