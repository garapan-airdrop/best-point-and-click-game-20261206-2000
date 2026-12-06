// config.js — semua angka dan teks tetap game "The Lighthouse Keeper's Last Night".
// Satu-satunya tempat konstanta scene, hotspot, dan dialog tinggal.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const FLOOR_Y = 560;
export const WALK_SPEED = 260; // px per detik

export const PALETTE = {
  wall: '#2b2118',
  wallDark: '#1d150f',
  floor: '#4a3220',
  floorLight: '#5d4028',
  wood: '#6b4423',
  woodDark: '#4e3018',
  brass: '#c9a227',
  brassDark: '#8a6d1d',
  glass: '#0e2a3f',
  sea: '#123a52',
  seaDark: '#0b2637',
  storm: '#1a2436',
  lampGlow: '#ffd76a',
  ink: '#f3e9d2',
  inkDim: '#c9b896',
  panel: '#171008',
  panelEdge: '#6b4423',
};

export const HOTSPOTS = {
  lamp: { id: 'lamp', label: 'Lampu Kuningan', x: 185, y: 285, w: 150, h: 165, standX: 300, standY: 560 },
  drawer: { id: 'drawer', label: 'Laci Meja', x: 150, y: 445, w: 220, h: 95, standX: 260, standY: 560 },
  gull: { id: 'gull', label: 'Kapten Biskuit', x: 845, y: 360, w: 130, h: 110, standX: 830, standY: 560 },
  logbook: { id: 'logbook', label: 'Buku Log', x: 395, y: 395, w: 120, h: 55, standX: 430, standY: 560 },
  basket: { id: 'basket', label: 'Keranjang Ikan', x: 55, y: 480, w: 120, h: 75, standX: 150, standY: 560 },
  key: { id: 'key', label: 'Kunci Kuningan', x: 880, y: 500, w: 70, h: 40, standX: 900, standY: 560 },
  window: { id: 'window', label: 'Jendela Badai', x: 790, y: 70, w: 440, h: 350, standX: 1010, standY: 560 },
};

export const LINES = {
  intro: 'Mira: Badai makin kencang, dan lampu mercusuar padam. Kapal itu menuju karang — aku harus menyalakannya lagi.',
  lookLampDry: 'Mira: Lampu kuningan ini kering. Tangkinya kosong — butuh minyak dulu, baru api.',
  lookLampOiled: 'Mira: Tangki sudah terisi minyak. Sekarang tinggal menyalakannya dengan korek.',
  lookLampLit: 'Mira: Lampunya menyala! Cahayanya menembus badai.',
  drawerLocked: 'Mira: Laci terkunci. Kuncinya pasti ada di sekitar sini...',
  drawerEmpty: 'Mira: Laci sudah kosong. Korek dan kaleng minyak sudah di tanganku.',
  drawerOpen: 'Mira: Terbuka! Korek api dan kaleng minyak — persis yang kubutuhkan.',
  gullHungry: 'Kapten Biskuit: "Kraw! Satu kaki, sejuta cerita. Ikan dulu, baru bicara."',
  gullFed: 'Kapten Biskuit: "Kraw! Kau baik juga. Ambil kunci laci itu — jatuh dari paruhku tadi."',
  gullFriend: 'Kapten Biskuit: "Kraw! Lampu sudah menyala? Kapal itu berbelok! Kita pahlawan, Mira!"',
  gullNoFish: 'Kapten Biskuit menatapmu tajam. Dia jelas menunggu sesuatu yang amis.',
  giveFish: 'Mira: "Nih, satu ikan buat kapten." Kapten Biskuit menelannya, lalu menjatuhkan sebuah kunci kecil.',
  takeKey: 'Mira: Kunci kuningan kecil — pas untuk laci meja.',
  noKeyYet: 'Mira: Belum ada kunci di sini. Kapten Biskuit mungkin tahu di mana.',
  fillOil: 'Mira: Minyak dituang ke tangki lampu sampai penuh. Bau minyak bercampur garam.',
  needOil: 'Mira: Tangki masih kosong. Aku butuh kaleng minyak dari laci.',
  lightLamp: 'Mira: Korek menyala... lampu kuningan menangkap api. Cahaya hangat membelah malam!',
  needMatches: 'Mira: Tangki sudah penuh, tapi aku butuh korek untuk menyalakannya.',
  logbook: 'Buku Log: "Lampu padam jam 9 malam. Minyak di laci, kunci... entah di mana. Camar itu suka ikan."',
  basket: 'Mira: Keranjang ikan — sisa satu ekor sudah kubawa. Camar di jendela pasti menginginkannya.',
  windowStorm: 'Mira: Kapal itu makin dekat ke karang. Aku harus cepat.',
  windowLit: 'Mira: Kapal berbelok menjauh dari karang. Mereka selamat... kita selamat.',
  walkOnly: 'Mira berjalan ke sana.',
  nothing: 'Tidak ada yang bisa dilakukan di sini.',
};
