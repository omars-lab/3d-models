# 3D Model Gallery

[![Open the gallery](https://img.shields.io/badge/gallery-live-8a6d00)](https://blog.bytesofpurpose.com/3d-models/)
[![Made with OpenSCAD](https://img.shields.io/badge/made_with-OpenSCAD-8a6d00)](src/)
[![3D-printable STL files](https://img.shields.io/badge/print_files-STL-8a6d00)](https://blog.bytesofpurpose.com/3d-models/)
[![License: GPL v3](https://img.shields.io/badge/license-GPL_v3-8a6d00)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/omars-lab/3d-models?color=8a6d00)](https://github.com/omars-lab/3d-models/commits)

Islamic geometric art and Middle Eastern architecture as 3D-printable models. Each one is written as
code, so a shape can be changed by editing a number.

[![The gallery: an arabesque, an eight-point star, a crescent, a minaret and other cookie cutters](docs/media/gallery.webp)](https://blog.bytesofpurpose.com/3d-models/)

**[Open the gallery](https://blog.bytesofpurpose.com/3d-models/)** to see every model, read its source
and download its print file.

## What is here

| Group | Designs | Source |
|---|---|---|
| Geometry | Arabesque, eight-point star, circle | [`src/CookieCutters/`](src/CookieCutters/) |
| Symbols | Crescent with star, Kaaba | [`src/CookieCutters/`](src/CookieCutters/) |
| Architecture | Minaret, two mosques, three lanterns | [`src/CookieCutters/`](src/CookieCutters/) |
| Orbs | Openwork spheres built from star and rosette patterns | [`src/Orbs/`](src/Orbs/) |
| Coasters | Patterns split into pieces that lock together | [`src/Coasters/`](src/Coasters/) |

<table>
  <tr>
    <td><img src="docs/catalog/media/library/orbs/Star-Orb.webp" alt="Star orb" width="200"></td>
    <td><img src="docs/catalog/media/library/orbs/Rosette-Orb.webp" alt="Rosette orb" width="200"></td>
    <td><img src="docs/catalog/media/library/rosettes/Andalusian.webp" alt="Andalusian rosette" width="200"></td>
    <td><img src="docs/catalog/media/library/rosettes/Rosette-12r.webp" alt="Twelve-fold rosette" width="200"></td>
  </tr>
</table>

## Print one

1. Open the [gallery](https://blog.bytesofpurpose.com/3d-models/) and press **STL** on a model.
2. Slice it with a 0.2 mm layer and 20 to 30% infill. The cookie cutters need no supports.
3. Print.

## Change one

You need [OpenSCAD](https://openscad.org/).

```bash
git clone https://github.com/omars-lab/3d-models.git
cd 3d-models
make cookie-cutters   # draw every cutter and write its STL file into build/
make site             # serve the gallery on your machine
```

Open any `.scad` file in [`src/CookieCutters/`](src/CookieCutters/), change a number, and render. (The
orbs and coasters are `.bkr` files, written in a pattern language of their own.) Shared shapes are in
[`BasicShapes.scad`](src/BasicShapes.scad) and [`ComplexShapes.scad`](src/ComplexShapes.scad). The
`build/` folder is made by these commands and is not in git.

## More

- [Design notes, print records and guides](docs/README.md)
- [What has been printed](docs/prints.md)

## License

GPL v3, see [LICENSE](LICENSE).
