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
| `src/scene/` | Everything WebGL: the globe, its shader, the geometry frame, and the country overlay raster |
| `src/nav/` | The constellation overlay, nav definitions, and the scene↔SVG bridge |
| `src/travel/` | Country geometry loading, click picking, and the shared travel selection |
| `src/pages/` | One component per route |
| `src/data/resume.ts` | All résumé copy, in one place |
| `src/data/travel.ts` | Countries, categories, and trips for the travel globe |
| `public/earth.glb` | Source model (Sketchfab export) |
| `public/earth-color.jpg` | Diffuse map, extracted from the glb |
| `public/countries-110m.geo.json` | Natural Earth 1:110m borders, stripped (see below) |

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

**The globe has three modes**, not two: `home` (centred), `parked` (small, off in
the margin), and `travel` (centred and larger still). `Globe.tsx` picks its
scale, position, dim, and overlay targets from the mode and eases them all with
the same curve — which is why the countries fade up in step with the globe
growing, rather than racing it.

**Countries are a texture, not geometry** (`scene/countryOverlay.ts`). Visited
countries are rasterised into a 2048×1024 equirectangular canvas and blended into
the albedo *before* lighting, so the fills posterise and catch the terminator
exactly like land instead of sitting on top as flat stickers. Core WebGL cannot
draw a line wider than 1px, so vector borders were never really an option either.
Selecting a trip repaints the canvas rather than adding a shader uniform — a
repaint costs a few ms and keeps the fragment path branch-free.

**The overlay does not use the mesh UVs.** It derives lat/lon analytically in the
fragment shader from object-space position — `asin(p.y)` for latitude, `atan(p.x,
p.z)` for longitude — which works because `buildGlobeFrame` has already rotated
north to +Y and the prime meridian to +Z. This deliberately sidesteps the
`flipY`/mirrored-`u` coupling above: the overlay cannot break that invariant
because it never touches those UVs. The same inverse appears in three places —
the shader, `travel/pickCountry.ts`, and `globeGeometry.ts`'s `latLonToVector` —
and all three depend on that alignment, so they move together. `lonSign` is
carried on the frame for exactly this reason.

**The geo asset is prepared, not raw.** Natural Earth's 110m admin-0 GeoJSON
ships 168 properties per feature at 838KB; stripped to `iso` + `name` + geometry
and rounded to 2dp it is 173KB (54KB gzipped), and 0.01° is about a sixteenth of
an overlay pixel so nothing visible is lost. ISO codes are normalised during that
prep — Natural Earth stores `-99` for France, Norway, Kosovo, N. Cyprus and
Somaliland, resolved against `ADM0_A3` — so the runtime loader stays trivial. The
file is fetched lazily on first visit to `/travel` and never on the home page.

No antimeridian special-casing anywhere: Natural Earth already splits Russia and
Fiji at ±180, and the only ring spanning the full width is Antarctica's polar
closure, which fills correctly as the bottom band.
