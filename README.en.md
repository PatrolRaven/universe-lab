# Universe Lab

[Русский](README.md) · [English](README.en.md)

Universe Lab is an interactive space encyclopedia in English and Russian. It brings together an orbital simulation, a catalog of celestial bodies, hands-on lessons and 3D planet exploration.

[Open Universe Lab](https://patrolraven.github.io/universe-lab/)

[Demo and gallery](docs/demo.md) · [Technical case: architecture, physics, performance, and tests](docs/technical-case.md)

[![Solar System orbital simulation](docs/gallery/simulation.jpg)](docs/demo.md)

## Sections

- **Galaxy.** An interactive map of the Milky Way opens at startup. Drag the map to rotate it, zoom with the wheel or a two-finger gesture, and pan with the right mouse button or two fingers. Select the Solar System marker to open its simulation. “Binary Star” and “Sandbox” are available in the model list outside the map. The galaxy shape and star field are procedurally generated, while the Sun's position is based on observations.
- **Simulation.** A full-screen planetarium with a Solar System overview, educational scenes, and dedicated models of Earth–Moon, Jupiter and its moons, Saturn and its moons, and Pluto–Charon. Select bodies on the scene or in the bottom bar, read details in the side panel, change the view, and control the visibility of orbits, trails, labels, and glow.
- **Library.** An index and illustrated articles about the Sun, eight planets, five dwarf planets, 22 natural satellites, and eight educational bodies. The index searches Russian and English names and filters by type. For bodies present in the scene, you can focus the camera from their article.
- **Explorer.** Interactive globes of the eight planets. Use the arrows to rotate a globe and `+` and `−` to zoom. On touchscreens, drag with one finger and pinch with two. The back button returns to the scene or to the previous article and search results. Reference pages are available without WebGL.

Reference data and source links are included in the articles. Image credits for the encyclopedia and globe maps are listed in [object image sources](public/objects/SOURCES.md), [planet map sources](public/planets/SOURCES.md), and [Earth map sources](public/earth/SOURCES.md). Scene distances are adjusted for clarity. The simulation is not intended for ephemeris calculations.

## Lessons

Change a planet’s orbit, investigate the barycenter, follow Galileo’s observations of Jupiter’s moons, or sample the radial velocity of 51 Pegasi. The graph and data table share samples from an independent simulation. The experiments and assessments work without WebGL. With WebGL, you can also explore a lesson model in 3D and return to the lesson.

Completed lessons are stored in the current browser. If storage is unavailable or the stored record is unreadable or from a newer version, progress is kept in memory for the session. Saved models and lesson progress use separate storage keys.

## Star atlas

Open Comparison from the library to compare celestial bodies or star systems. Planet counts refer to bodies included in each model. Exoplanet masses, radii and periods include published uncertainties where catalogued. A ≥ sign marks a lower bound. “No data” marks a missing measurement.

Search accepts Russian and international names. Select an object layer or open the region within 30 pc of the Sun. Exoplanets appear on the overview map at the position of their host star. “Open model” is available for Sirius, Proxima Centauri, TRAPPIST-1, Kepler-11, HD 219134, and 51 Pegasi.

Positions are calculated from ICRS coordinates and distance estimates. Sources and parameters are listed in the catalog articles. Periods in the articles come from publications or catalogs. Simulations use published orbital parameters and illustrative initial positions for the bodies, so they are not intended for ephemeris calculations.

## Moon systems

Open a model under “Scenarios and layers”, from the Earth, Jupiter, or Saturn panel, or from a moon's article. Returning to a model restores the camera, body selection, simulation time, and pause state. Each model has its own playback rate. Coordinates in moon systems are shown in kilometers from the center of mass.

The engine uses physical masses and distances. Enlarged body sizes apply to rendering. Initial phases are illustrative, and the simulation treats bodies as point masses. [JPL satellite physical parameters](https://ssd.jpl.nasa.gov/sats/phys_par/) · [JPL satellite mean elements](https://ssd.jpl.nasa.gov/sats/elem/)

## Custom systems

Open “Мои системы” (My systems) to build a model with one star and up to eight planets, set their orbits, and run the simulation. Models are stored in the current browser. Export JSON or share a link to transfer the initial parameters and reproduce the simulation in another browser.

Use “Сравнить тела” (Compare bodies) in the library to compare the mass, radius, and orbital period of catalog objects and bodies from saved models. Editing, sharing, and comparison work without WebGL. Running the 3D simulation requires WebGL 2. Valid initial parameters do not guarantee long-term orbital stability.

## Run locally

You need Node.js 22, npm, and a browser with WebGL 2 for the 3D scene.

```bash
npm ci
npm run dev
```

Run `npm test` and `npm run build`, then install Chromium with `npx playwright install chromium` and run `npm run test:e2e`. The production build is written to `dist/`. GitHub Actions checks pushes and pull requests targeting `main`. A GitHub Pages deployment is triggered manually after approval and passes the same checks at the commit being deployed.

## Technologies

TypeScript, Three.js, WebGL 2, Vite, and Vitest. The physics engine calculates pairwise gravity with the Velocity Verlet method. The simulation runs automatically. The system's reduced-motion setting pauses simulation time and disables travel animations.

The simulation offers playback at 0.25×, 1×, 2×, and 4×. Single step advances by one physics tick while paused. Reset restores the initial state, default body and overview and keeps the playback speed and pause setting.

Add interface and educational content in Russian and English. Keep scientific notation in its standard form.

## License

The original Universe Lab code is proprietary. Third-party dependencies, images and data retain their own terms and credits. [Code license notice](LICENSE)
