# rachadnouiga.nyc

Personal site. A dithered globe sits in the middle of the home screen with the
nav items strung around it, each one wired to a real place on the surface. The
wires track their anchor points as the globe turns, and the globe is draggable.

```bash
npm install
npm run dev      # vite, port 3000
npm run build    # tsc -b && vite build
npm run lint
```

## Layout

| Path | What lives there |
| --- | --- |
| `src/scene/` | Everything WebGL: the globe, its shader, and the geometry frame |
| `src/nav/` | The constellation overlay, nav definitions, and the scene↔SVG bridge |
| `src/pages/` | One component per route |
| `src/data/resume.ts` | All résumé copy, in one place |
| `public/earth.glb` | Source model (Sketchfab export) |
| `public/earth-color.jpg` | Diffuse map, extracted from the glb |

## The parts worth knowing about

**The bitmap look** (`scene/ditherMaterial.ts`) is a single fragment shader, not
a post-processing pass, so the page text stays crisp. It samples the map on a
coarse texel grid, shades it with a hard terminator, then quantises to five
levels per channel against an 8×8 ordered-dither threshold evaluated in *screen*
space — the dot grid stays fixed while the globe rotates under it. Colour
survives; only the palette depth is thrown away.

**Texture orientation.** The extracted map stores the north pole along its
*bottom* edge (verified by land coverage: the lower band is 33% land, the upper
8%). So the texture keeps `flipY = true`, and the shader mirrors `u` to undo the
longitude reversal that a vertical flip implies. Change one of those and you
must change the other.

**Anchor coordinates are real.** `scene/globeGeometry.ts` does not trust the
asset's orientation. It bakes the Sketchfab node transforms down, then *measures*
the sphere's own frame from its UVs — prime meridian, polar axis, and the sign
of increasing longitude — and rotates the geometry onto the world axes. Nav
items in `nav/navItems.ts` are therefore plain latitude/longitude, and the idle
spin runs about the true polar axis.

**Connector wires** (`nav/linkBridge.ts`) are drawn by the render loop writing
`d` attributes straight into the SVG nodes the overlay registers. Routing 60fps
screen projections through React state would cost more than the drawing does.
Labels stay real DOM links, so focus and keyboard nav work normally.

**Route transitions.** `App.tsx` holds the outgoing route for 260ms so it can
fade out before the next fades in, while the globe eases to its parked position
in the margin. A deep link to a subpage opens with the globe already parked.
