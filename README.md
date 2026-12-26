# Meu apê em 3D

A walkable 3D apartment that runs in the browser: four furnishing layouts, eight styles, the 2027 paint colours and a guided tour.

Live: https://meuape-3d.netlify.app

## What it does

- **Decors** change the furniture: _Noturno_ (black, graphite, brown and dark blue; opens first), _Prata_ (silver, grey, black, brown), _Alto padrão_ (walnut, marble, brass) and _Modulados_ (fitted cupboards up to the ceiling; benches, poufs and beds double as storage).
- **Styles** and **2027 colours** swap materials over any decor without rebuilding it.
- **Bedroom 1** is an office in every decor: a wall-to-wall bench with two 27" monitors and an upright dock for two laptops, one PC that also drives a 43" TV for controller play, a task chair, a gaming recliner with footrest, bookcases and task lighting.
- **Sliding doors** in every room, on rails in front of the wall, plus sliding leaves on the wardrobe and cupboards. Only the front door and the appliances swing.
- **Air conditioning**: indoor units in the living room, office and suite, above the facade openings, with one outdoor unit behind louvres on the terrace.
- **Guided tour** walks through ten stops along collision-free paths. Dragging or pressing a key pauses it, so the visitor can look around and resume. With reduced motion enabled it cuts between stops.
- **Touch first**, for phones and for tablets handed to a client: one finger turns the plan, a pinch zooms where the fingers are, twisting two fingers rotates it, and a double tap on a room walks into it. Inside, one finger looks around and a pinch zooms. Turning the device frames the plan again.
- **Works offline**: it opens from the link with nothing to install. After the first visit every decor is stored on the device, and the page says when it is ready. Adding it to the home screen gives it an icon and a full screen.
- **Screen stays on** during the guided tour, where the browser supports it.
- **Free walk** with W A S D, arrow keys or on-screen buttons.
- The address keeps the choice, for example `#modulados,japandi,aqua-splash`. Add a view (`sala`), `noite`, `medidas` or `tour` to open there.

## Run

```bash
pnpm install
pnpm dev
pnpm test
pnpm lint
pnpm format
pnpm build
```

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

## Performance

- Static furniture is merged into one mesh per material.
- Frames render only while something moves; shadows render only when the scene changes.
- The pixel ratio drops while frames are slow and returns to full sharpness at rest. Touch devices start moving at a ratio of 1.5 and never go below 1.
- Every device gets the full-resolution textures. Each image is uploaded to the GPU once, whatever sizes it repeats at, and its decoded copy is freed.
- Textures start downloading before the scene is built, and models while its shaders compile.
- A lost WebGL context, common when a tablet returns from the background, reloads the page with the same choice.
- Models use meshopt compression and WebP textures, and download only for the decor in use.
- Hashed assets are cached as immutable.

## Sources

- Models and textures: [Poly Haven](https://polyhaven.com) and [ambientCG](https://ambientcg.com), CC0.
- Style ranking: average monthly Google Brazil searches for living rooms, October 2025 to August 2026, study by Inflow published by [AL1](https://al1.com.br). It measures searches, not purchases.
- 2027 colours: Pantone Aqua Splash 14-4812, Suvinil Sol da Meia-Noite and Coral Pedra Natural. Screen tones are approximations; check a physical sample.

Measurements come from a floor plan and are illustrative. The skyline is not a real view.
