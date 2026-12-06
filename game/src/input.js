// input.js — klik, hover, dan kursor. Klik hotspot = Mira berjalan ke sana,
// lalu aksi berjalan saat ia sampai. Klik lantai kosong = jalan saja.
// Kursor berubah jadi pointer + tooltip nama hotspot di atas hotspot.

import { HOTSPOTS } from './config.js';
import { visibleHotspots } from './world.js';

export function hotspotAt(world, x, y) {
  for (const id of visibleHotspots(world)) {
    const h = HOTSPOTS[id];
    if (h && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

export function attachInput(canvas, world, handlers) {
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    const id = hotspotAt(world, p.x, p.y);
    handlers.onHover(id);
    canvas.style.cursor = id ? 'pointer' : 'default';
  });
  canvas.addEventListener('mouseleave', () => handlers.onHover(null));
  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);
    const id = hotspotAt(world, p.x, p.y);
    if (id) handlers.onHotspot(id);
    else handlers.onFloor(Math.max(60, Math.min(1220, p.x)));
  });
  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      handlers.onCycleHotspot();
    }
  });
  canvas.tabIndex = 0;
}
