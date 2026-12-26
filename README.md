<div align="center">

# Meu apê em 3D

**Walk through an apartment before it is furnished, on any phone, tablet or computer.**

Four furnishing layouts, eight styles, the 2027 paint colours and a guided tour, in the browser, with nothing to install.

[![Live site](https://img.shields.io/badge/live-meuape--3d.netlify.app-c68b59?style=flat-square)](https://meuape-3d.netlify.app)
![PWA](https://img.shields.io/badge/PWA-works_offline-2f6f4f?style=flat-square)
![Three.js](https://img.shields.io/badge/three.js-0.187-111111?style=flat-square&logo=threedotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![Biome](https://img.shields.io/badge/Biome-2-60a5fa?style=flat-square&logo=biome&logoColor=white)

### [Open the apartment](https://meuape-3d.netlify.app) · [Start the guided tour](https://meuape-3d.netlify.app/#noturno,tour)

<a href="https://meuape-3d.netlify.app/#noturno"><img src="docs/images/model.jpg" alt="The whole apartment seen from above at an angle, furnished in the Noturno decor"></a>

</div>

## Why

A floor plan does not show whether the sofa fits or how the room feels. Meu apê em 3D is made for the moment a broker hands a tablet to a client: it opens from a link, answers to touch, and keeps working in a building with no signal.

## Four decors

Each decor changes the furniture, not just the colours. Select an image to open it.

|                                                                     Noturno                                                                      |                                                                   Prata                                                                    |
| :----------------------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------: |
|       <a href="https://meuape-3d.netlify.app/#noturno,sala"><img src="docs/images/noturno.jpg" alt="Living room in the Noturno decor"></a>       |       <a href="https://meuape-3d.netlify.app/#prata,sala"><img src="docs/images/prata.jpg" alt="Living room in the Prata decor"></a>       |
|                                                Black, graphite, brown and dark blue. Opens first.                                                |                                                       Silver, grey, black and brown.                                                       |
|                                                                 **Alto padrão**                                                                  |                                                               **Modulados**                                                                |
| <a href="https://meuape-3d.netlify.app/#alto-padrao,sala"><img src="docs/images/alto-padrao.jpg" alt="Living room in the Alto padrão decor"></a> | <a href="https://meuape-3d.netlify.app/#modulados,sala"><img src="docs/images/modulados.jpg" alt="Living room in the Modulados decor"></a> |
|                                                            Walnut, marble and brass.                                                             |                               Fitted cupboards up to the ceiling; benches, poufs and beds double as storage.                               |

Eight **styles** and the **2027 colours** swap the materials over any decor without rebuilding it.

## Day, night and measurements

|                                                                       Night lighting                                                                       |                                                                  Room measurements                                                                  |
| :--------------------------------------------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------: |
| <a href="https://meuape-3d.netlify.app/#noturno,suite,noite"><img src="docs/images/night.jpg" alt="Suite at night, lit by pendants and a light strip"></a> | <a href="https://meuape-3d.netlify.app/#noturno,cima,medidas"><img src="docs/images/plan.jpg" alt="Plan from above with the size of each room"></a> |

## Made for touch

<div align="center">
  <img
    src="docs/images/tablet.jpg"
    alt="Kitchen on a tablet screen, with the controls"
    height="420"
  >
  <img
    src="docs/images/phone.jpg"
    alt="Living room on a phone screen, with the controls"
    height="420"
  >
</div>

| Gesture           | On the plan                 | Inside a room |
| ----------------- | --------------------------- | ------------- |
| One finger        | Turns the plan              | Looks around  |
| Pinch             | Zooms where the fingers are | Zooms         |
| Twist two fingers | Rotates the plan            |               |
| Double tap        | Walks into that room        |               |

On a computer, drag to look and walk with `W` `A` `S` `D` or the arrow keys. On-screen arrows do the same on touch.

## What it does

- **Guided tour** through ten stops along collision-free paths. Dragging or pressing a key pauses it, so the visitor can look around and resume. With reduced motion enabled it cuts between stops. The screen stays on where the browser supports it.
- **Works offline.** After the first visit every decor is stored on the device, and the page says when it is ready.
- **Home-screen icon**, optional: "Add to Home Screen" in the browser menu gives it an icon and a full screen.
- **Shareable address.** The link keeps the decor, style and colour, and can open in a given room, at night or with measurements.
- **A real office** in bedroom 1: a wall-to-wall bench with two 27" monitors, a dock for two laptops, a PC that also drives a 43" TV, a task chair and a gaming recliner.
- **Planned details**: sliding doors in every room and air conditioning with its outdoor unit behind louvres on the terrace.

### Links

Add the choices after `#`, separated by commas.

| Link                                                                                             | Opens                         |
| ------------------------------------------------------------------------------------------------ | ----------------------------- |
| [`#modulados,japandi,aqua-splash`](https://meuape-3d.netlify.app/#modulados,japandi,aqua-splash) | A decor, a style and a colour |
| [`#alto-padrao,cozinha`](https://meuape-3d.netlify.app/#alto-padrao,cozinha)                     | A room                        |
| [`#noturno,suite,noite`](https://meuape-3d.netlify.app/#noturno,suite,noite)                     | A room at night               |
| [`#prata,cima,medidas`](https://meuape-3d.netlify.app/#prata,cima,medidas)                       | The plan with measurements    |
| [`#noturno,tour`](https://meuape-3d.netlify.app/#noturno,tour)                                   | The guided tour               |

## Performance

- Static furniture is merged into one mesh per material.
- Frames render only while something moves; shadows render only when the scene changes.
- The pixel ratio drops while frames are slow and returns to full sharpness at rest. Touch devices start moving at a ratio of 1.5 and never go below 1.
- Every device gets the full-resolution textures. Each image is uploaded to the GPU once, whatever sizes it repeats at, and its decoded copy is freed.
- Textures start downloading before the scene is built, and models while its shaders compile.
- A lost WebGL context, common when a tablet returns from the background, reloads the page with the same choice.
- Models use meshopt compression and WebP textures, and download only for the decor in use.
- Hashed assets are cached as immutable.

## Run

```bash
pnpm install
pnpm dev
```

| Command       | Does                               |
| ------------- | ---------------------------------- |
| `pnpm test`   | Runs the tests with coverage       |
| `pnpm lint`   | Checks format and lint with Biome  |
| `pnpm format` | Formats the code                   |
| `pnpm build`  | Type-checks and builds into `dist` |

Offline use is active only in the production build.

## Structure

Imports only point down the list.

| Layer          | Holds                                         |
| -------------- | --------------------------------------------- |
| `src/app`      | start-up and styles                           |
| `src/widgets`  | viewer, decor panel, tour bar                 |
| `src/features` | tour, walk, look selection                    |
| `src/entities` | apartment shell, furniture, decors, looks     |
| `src/shared`   | scene primitives, asset loading, path finding |

To add a decor, write its builder in `src/entities/decor` and register it in `decors.ts`. The tests check that every tour stop is reachable and that the furniture stays inside the walls. To add a style, append it to `src/entities/look/styles.ts`.

Coverage thresholds (90%) apply to `entities`, `features` and `shared`. The WebGL stage, the skyline and screen canvases, widgets and start-up are checked in a browser instead.

## Sources

- Models and textures: [Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com), CC0.
- Style ranking: average monthly Google Brazil searches for living rooms, October 2025 to August 2026, study by Inflow published by [AL1](https://al1.com.br). It measures searches, not purchases.
- 2027 colours: Pantone Aqua Splash 14-4812, Suvinil Sol da Meia-Noite and Coral Pedra Natural. Screen tones are approximations; check a physical sample.

Measurements come from a floor plan and are illustrative. The skyline is not a real view.
