# The Lighthouse Keeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/garapan-airdrop/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/garapan-airdrop/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

Game point-and-click original untuk bounty make.fun **"Make the best point and click game"**.

## Cerita

Kamu **Mira**, penjaga mercusuar di malam badai. Lampu mercusuar padam dan sebuah
kapal di kejauhan melaju menuju karang. Nyalakan lagi lampunya sebelum kapal kandas.

## Cara bermain

Klik hotspot untuk membuat Mira berjalan ke sana dan memakainya. Kursor berubah
jadi pointer di atas hotspot, lengkap dengan nama hotspotnya.

1. Beri ikanmu ke **Kapten Biskuit**, camar berkaki satu di ambang jendela —
   dia ingat kebaikanmu dan menjatuhkan kunci laci.
2. Ambil kunci, buka **laci meja**, ambil korek api dan kaleng minyak.
3. Isi minyak ke **lampu kuningan**, lalu nyalakan dengan korek.
4. Lampu menyala, kapal berbelok, malam selamat.

Camar itu NPC yang mengingat apa yang kamu lakukan: bicara padanya sebelum dan
sesudah diberi ikan menghasilkan dialog yang berbeda. Buku log di meja menyimpan
petunjuk kalau kamu buntu.

## Teknologi

- Canvas 2D, semua art digambar prosedural di kode — tanpa aset eksternal.
- Suara WebAudio sederhana yang di-generate di kode.
- File statis, tanpa network request, jalan offline penuh.
- Screenshot deterministik: `?shot=start|play|end&seed=1`.

## Struktur kode

- `game/index.html` — halaman game
- `game/src/main.js` — bootstrap + game loop
- `game/src/config.js` — konstanta, hotspot, dialog
- `game/src/world.js` — state + logika puzzle
- `game/src/render.js` — lukisan scene
- `game/src/input.js` — klik / hover / kursor
- `game/src/dialogue.js` — pembungkus teks dialog
- `game/src/audio.js` — bleeps WebAudio
- `game/src/shots.js` — state deterministik untuk screenshot

## Jalankan lokal

```sh
node serve.ts
# buka http://localhost:8080/
```

## Build dossier

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entry untuk [make.fun](https://make.fun/c/best-point-and-click-game-20261206-2000?ref=jjqnkn84).
