# Turntable pictures of a model

A turntable picture shows a model spinning slowly: an animated AVIF with every frame, a WebP with
every 4th frame for browsers that do not show AVIF, and a still of the first frame for people who
turn motion off. The portfolio's 3D Model Gallery card uses the Star Orb's.

## Make one

```bash
make orbs              # builds build/stls/StarOrb.stl, if it is not there yet
make turntable         # writes build/turntable/star-orb.avif, star-orb.webp and star-orb-still.webp
make turntable-selftest
```

For another model, run the tool directly. Add `--symmetry N` only when the model looks the same N times
in one turn (2 for the Star Orb); on any other model the loop jumps when it starts over:

```bash
tools/turntable.py render build/stls/<Model>.stl --out build/turntable/<name> \
  --frames 72 --size 240 --seconds 6 --quality 50 --avif 32 --webp-every 4
```

| Option | What it does | Star Orb value |
|---|---|---|
| `--size` | Picture width and height in pixels. Use twice the size it shows at, so it stays sharp on a Retina screen | 240 (shown 120 tall) |
| `--frames` | Frames in one loop. 18 frames of a quarter second each looked jerky at card size; 72 frames of 83 ms each is smooth | 72 |
| `--symmetry N` | The loop covers 1/N of a turn. Use it when the model looks the same after that much turning: the loop is seamless and the file is N times smaller | 2 |
| `--quality` | WebP and still quality, 0 to 100 | 50 |
| `--avif Q` | Also write the AVIF, from every frame, at quality Q. Needs Pillow 11.3 or later | 32 |
| `--webp-every N` | Keep every Nth frame in the WebP fallback; each shows N times as long, so the loop's length is the same. N must divide `--frames` | 4 |
| `--tilt`, `--up`, `--color`, `--seconds` | Camera tilt in degrees, the model's up axis, the color as hex, and the loop's length | defaults |

The Star Orb at these values: the AVIF is about 440 KB, the WebP about 330 KB, the still 14 KB. It takes about 40 seconds on an M-series Mac.

## Why a renderer of our own

The standard tools for this (Blender, or a browser 3D viewer such as `<model-viewer>`) were weighed
first. Blender is a large install for one small picture, and a live 3D viewer on a portfolio card
loads a whole library and the full STL for something a looping picture does just as well. So the
tool draws the model itself with numpy and Pillow: it sorts the triangles back to front, lights
each one flat, draws at three times the size and shrinks the picture so the edges are smooth. The
background is transparent, so the picture sits on a light or dark card.

It suits models made of many small triangles, such as the orbs. A model with large flat faces (a coaster,
a letter, a brick) can come out wrong: a step in brightness across a face, or a part hidden behind the
face it stands on. Look at the picture before you use it.

## Where the pictures go

`build/` is gitignored, so the pictures are not kept in this repo. The portfolio keeps its own copy
next to its cards. After you change the model or the settings, make the picture again and give the
portfolio the new copy.
