# SkyLight

A lightweight, modular WhatsApp bot built with Node.js ES modules and Baileys.

## Requirements

- Node.js 20 or newer
- npm
- A WhatsApp account used for the bot session

## Installation

```bash
git clone https://github.com/irhsrykhan01/skylight.git
cd skylight
npm install
cp .env.example .env
```

Set the environment variables in `.env` for local development, or configure the same variables in your hosting panel. This project does not load `.env` automatically; use your host's environment-variable support or add a dotenv loader deliberately.

## Configuration

| Variable | Purpose |
| --- | --- |
| `OWNER_NUMBERS` | Comma-separated owner phone numbers, digits only, with country code |
| `PREFIX` | Command prefix; defaults to `.` |
| `BOT_NAME` | Display name |
| `USE_PAIRING_CODE` | Set to `true` to request a pairing code; otherwise QR is used |
| `PAIRING_PHONE_NUMBER` | Phone number for pairing-code login |
| `API_BASE_URL` | Downloader API base URL |
| `USE_INTERACTIVE_MENU` | Set to `false` to disable Native Flow menus |
| `CHECK_UPDATES` | Set to `true` to check the latest GitHub commit at startup |

Never commit `.env`, the `session/` directory, or `database.json`. These contain private runtime data.

## Run

```bash
npm start
```

Scan the QR code shown in the terminal unless pairing-code mode is enabled.

## Project layout

- `commands/`: WhatsApp commands
- `events/`: Baileys event handlers
- `group/`: additional group commands
- `plugins/`: plugin hooks and group features
- `lib/`: serialization, database, utilities, and shared services
- `src/core/`: client lifecycle, loader, permissions, logging, and update check
- `src/service/`: compatibility exports for shared services
