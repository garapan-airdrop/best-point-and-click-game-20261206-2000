// world.js — state permainan + logika puzzle. Tidak ada gambar di sini,
// hanya aturan: apa yang Mira bawa, apa yang sudah terjadi, dan apa yang
// terjadi ketika ia memakai sesuatu pada sebuah hotspot.

import { LINES } from './config.js';

export function freshWorld() {
  return {
    miraX: 640,
    miraTargetX: 640,
    miraFacing: 1,
    walking: false,
    pendingAction: null,
    inventory: ['fish', 'logbook'],
    gaveFish: false,
    keyDropped: false,
    hasKey: false,
    drawerOpen: false,
    hasMatches: false,
    hasOil: false,
    lampOiled: false,
    lampLit: false,
    won: false,
    showTitle: true,
    dialogue: LINES.intro,
    gullTalked: 0,
    moves: 0,
  };
}

export const ITEM_NAMES = {
  fish: 'Ikan',
  logbook: 'Buku Log',
  key: 'Kunci Laci',
  matches: 'Korek Api',
  oil: 'Kaleng Minyak',
};

export function hasItem(world, item) {
  return world.inventory.includes(item);
}

export function giveItem(world, item) {
  if (!hasItem(world, item)) world.inventory.push(item);
}

export function takeItem(world, item) {
  world.inventory = world.inventory.filter((i) => i !== item);
}

// Hotspot kunci hanya ada setelah camar menjatuhkan kunci dan sebelum diambil.
export function visibleHotspots(world) {
  const ids = ['lamp', 'drawer', 'gull', 'logbook', 'basket', 'window'];
  if (world.keyDropped && !world.hasKey) ids.push('key');
  return ids;
}

// Satu aksi: apa yang terjadi saat Mira sudah sampai di hotspot.
export function useHotspot(world, id) {
  switch (id) {
    case 'lamp': {
      if (world.lampLit) { world.dialogue = LINES.lookLampLit; return; }
      if (!world.lampOiled) {
        if (hasItem(world, 'oil')) {
          takeItem(world, 'oil');
          world.lampOiled = true;
          world.dialogue = LINES.fillOil;
        } else world.dialogue = LINES.needOil;
        return;
      }
      if (hasItem(world, 'matches')) {
        world.lampLit = true;
        world.won = true;
        world.dialogue = LINES.lightLamp;
      } else world.dialogue = LINES.needMatches;
      return;
    }
    case 'drawer': {
      if (world.drawerOpen) { world.dialogue = LINES.drawerEmpty; return; }
      if (!world.hasKey) { world.dialogue = LINES.drawerLocked; return; }
      world.drawerOpen = true;
      giveItem(world, 'matches');
      giveItem(world, 'oil');
      world.hasMatches = true;
      world.hasOil = true;
      world.dialogue = LINES.drawerOpen;
      return;
    }
    case 'gull': {
      world.gullTalked += 1;
      if (!world.gaveFish) {
        if (hasItem(world, 'fish')) {
          takeItem(world, 'fish');
          world.gaveFish = true;
          world.keyDropped = true;
          world.dialogue = LINES.giveFish;
        } else world.dialogue = LINES.gullNoFish;
      } else if (world.won) world.dialogue = LINES.gullFriend;
      else world.dialogue = LINES.gullFed;
      return;
    }
    case 'key': {
      if (world.keyDropped && !world.hasKey) {
        world.hasKey = true;
        giveItem(world, 'key');
        world.dialogue = LINES.takeKey;
      } else world.dialogue = LINES.noKeyYet;
      return;
    }
    case 'logbook': world.dialogue = LINES.logbook; return;
    case 'basket': world.dialogue = LINES.basket; return;
    case 'window': world.dialogue = world.won ? LINES.windowLit : LINES.windowStorm; return;
    default: world.dialogue = LINES.nothing;
  }
}

// Gerakkan Mira satu langkah waktu (dt detik). Kembalikan true bila baru sampai.
export function stepWalk(world, dt, speed) {
  if (!world.walking) return false;
  const dx = world.miraTargetX - world.miraX;
  if (Math.abs(dx) < 4) {
    world.miraX = world.miraTargetX;
    world.walking = false;
    return true;
  }
  world.miraFacing = dx > 0 ? 1 : -1;
  world.miraX += Math.sign(dx) * speed * dt;
  return false;
}
