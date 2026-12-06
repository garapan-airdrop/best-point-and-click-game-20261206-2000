// shots.js — state deterministik untuk screenshot (?shot=start|play|end&seed=1).
// Tiap shot memainkan aturan game maju dari world segar sejumlah langkah
// tetap, tanpa animasi dan tanpa waktu berjalan, sehingga seed yang sama
// selalu memberi frame yang sama — screenshot adalah render nyata kode game.

import { freshWorld, useHotspot } from './world.js';
import { HOTSPOTS } from './config.js';

function teleportTo(world, hotspotId) {
  const h = HOTSPOTS[hotspotId];
  if (!h) return;
  world.miraX = h.standX;
  world.miraTargetX = h.standX;
  world.miraFacing = h.standX > 640 ? -1 : 1;
  world.walking = false;
}

function doAction(world, hotspotId) {
  teleportTo(world, hotspotId);
  useHotspot(world, hotspotId);
  world.moves += 1;
}

export function shotWorld(params) {
  const shot = params.get('shot') || 'start';
  const world = freshWorld();
  world.showTitle = shot === 'start';
  if (shot === 'play') {
    // Tengah puzzle: ikan sudah diberikan, kunci diambil, laci dibuka,
    // Mira berdiri di dekat lampu dengan korek + minyak di tas.
    doAction(world, 'gull');
    doAction(world, 'key');
    doAction(world, 'drawer');
    teleportTo(world, 'lamp');
    world.dialogue = 'Mira: Korek dan minyak sudah di tas. Sekarang isi lampu, lalu nyalakan.';
  } else if (shot === 'end') {
    // Ending: seluruh puzzle selesai, lampu menyala, kapal berbelok.
    doAction(world, 'gull');
    doAction(world, 'key');
    doAction(world, 'drawer');
    doAction(world, 'lamp');
    doAction(world, 'lamp');
    teleportTo(world, 'window');
    world.miraFacing = 1;
  }
  return world;
}

export function shotTime(shot) {
  // Waktu animasi beku per shot supaya hujan, api, dan kapal tidak bergerak
  // antar pengambilan screenshot.
  return shot === 'end' ? 2.4 : shot === 'play' ? 1.2 : 0.6;
}
