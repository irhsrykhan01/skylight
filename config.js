const ownerNumbers = (process.env.OWNER_NUMBERS || '')
  .split(',')
  .map(number => number.replace(/[^0-9]/g, ''))
  .filter(Boolean);

const apiBaseUrl = process.env.API_BASE_URL || 'https://skylight-api1.vercel.app/';

export default {
  botName: process.env.BOT_NAME || 'SkyLight',
  version: '1.0.0',
  owner: ownerNumbers,
  prefix: process.env.PREFIX || '.',
  pairing: {
    enabled: process.env.USE_PAIRING_CODE === 'true',
    phoneNumber: process.env.PAIRING_PHONE_NUMBER || ''
  },
  timezone: process.env.TZ || 'Asia/Jakarta',
  useInteractiveMenu: process.env.USE_INTERACTIVE_MENU !== 'false',
  apiBaseUrl,
  theme: {
    primary: 'cyan',
    success: 'green',
    warning: 'yellow',
    danger: 'red',
    info: 'blue'
  }
};
