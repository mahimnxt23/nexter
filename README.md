# Nexter

[![Netlify Status](https://api.netlify.com/api/v1/badges/b9b21af0-d566-438e-9d65-633200a52a09/deploy-status)](https://app.netlify.com/projects/nexter-3d/deploys)

A real-estate site where every home is a 3D place you can visit. Pick a home on the globe, fly down to it, look around from the air, then step inside.

**Live preview: [nexter-3d.netlify.app](https://nexter-3d.netlify.app)**

![The globe on the first page, with homes marked on it](docs/images/globe.jpg)

This is a portfolio project and an early preview. Two homes are open to visit, and four more are still on the drawing board. All homes are fictional.

## What you can do

- **Fly to a home.** The camera dives from the globe to the ground, and the house first appears as a blueprint, then turns into the finished building.
- **Look around from the air.** Drag to turn, scroll to come closer.
- **Step inside.** Open the house up floor by floor, or stand in each room and look in every direction.
- **Change the time of day.** The sun, sky, lamps and curtains all follow the slider.
- **Find a home** by country, price and number of rooms.

| | |
|---|---|
| ![Blueprint of the country house](docs/images/blueprint.jpg) | ![The finished country house by day](docs/images/england-day.jpg) |
| ![The Italian house at dusk](docs/images/italy-dusk.jpg) | ![Sunlight in the English bedroom](docs/images/england-bedroom.jpg) |

## Built with

- [Three.js](https://threejs.org) for the 3D scenes, with [N8AO](https://github.com/N8python/n8ao) for soft contact shadows
- [GSAP](https://gsap.com) for camera flights and page motion
- [Vite](https://vite.dev) for development and builds
- [Blender](https://www.blender.org) Cycles for the 360° room pictures
- [Netlify](https://www.netlify.com) for hosting

The buttons, sliders, dropdown and tick box are custom-made, with keyboard support. Visitors who prefer reduced motion get calmer transitions.

## Run it locally

You need Node.js 22.12 or newer.

```bash
git clone https://github.com/mahimnxt23/nexter.git
cd nexter/prototype
npm install
npm run dev
```

`npm run build` writes the finished site to `prototype/dist`.

The houses are described in code (`country.js` and `italy.js`) and packed into compact files ahead of time. After changing a house, or any file in `public/`, run `npm run pack`. It needs `ffmpeg` and `cwebp` on your path.

## What is where

| Path | Contents |
|---|---|
| `prototype/` | The 3D site, which is what Netlify publishes |
| `docs/` | The design document and the pictures above |
| `index.html`, `css/`, `sass/`, `img/` | The original static version of Nexter, still on [GitHub Pages](https://mahimnxt23.github.io/nexter/) |

## Credits

- Materials, furniture and trees: [Poly Haven](https://polyhaven.com), CC0
- Earth pictures: NASA
- Typefaces: Josefin Sans and Nunito, SIL Open Font License

The code is under the [MIT License](LICENSE).
