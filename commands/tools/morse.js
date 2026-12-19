const MORSE = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.',
  g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..',
  m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.',
  s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-',
  y: '-.--', z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...',
  '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--',
  "'": '.----.', '/': '-..-.', '(': '-.--.', ')': '-.--.-',
  '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
  '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.',
  '$': '...-..-', '@': '.--.-.'
};
const REVERSE = Object.fromEntries(Object.entries(MORSE).map(([char, code]) => [code, char]));

export default {
  name: 'morse',
  alias: ['kode-morse'],
  category: 'tools',
  desc: 'Konversi teks dan kode Morse.',
  cooldown: 2,
  async execute(m, { args }) {
    const action = (args[0] || 'encode').toLowerCase();
    const input = args.slice(1).join(' ').trim();
    if (!input) {
      return m.reply('Format:\n.morse encode <teks>\n.morse decode <kode morse>\nGunakan / untuk memisahkan kata saat decode.');
    }

    if (action === 'encode' || action === 'enc') {
      const output = [...input.toLowerCase()].map(char => {
        if (char === ' ') return '/';
        return MORSE[char] || '';
      }).filter(Boolean).join(' ');
      return m.reply(`*MORSE ENCODE*\n\n${output || 'Tidak ada karakter yang dapat dikonversi.'}`);
    }

    if (action === 'decode' || action === 'dec') {
      const words = input.split(/\s*\/\s*/);
      const output = words.map(word => word.trim().split(/\s+/).filter(Boolean).map(code => REVERSE[code] || '�').join('')).join(' ');
      return m.reply(`*MORSE DECODE*\n\n${output}`);
    }

    return m.reply('Aksi tidak dikenal. Gunakan encode atau decode.');
  }
};
