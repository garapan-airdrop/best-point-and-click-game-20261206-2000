// dialogue.js — satu baris dialog yang tampil di bawah scene.
// Dunia menyimpan teksnya; modul ini hanya membungkus teks ke baris-baris
// pendek supaya muat di panel dialog.

export function wrapDialogue(text, maxChars) {
  const words = String(text).split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if ((current + ' ' + word).trim().length > maxChars && current) {
      lines.push(current);
      current = word;
    } else current = (current + ' ' + word).trim();
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

export function setDialogue(world, text) {
  world.dialogue = text;
}
