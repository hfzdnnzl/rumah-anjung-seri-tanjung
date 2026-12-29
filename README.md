# Rumah Anjung Seri Tanjung — Revision E

A raised Malay timber house concept with **curved layar roof gables on both roof tiers** and a matching arched upper-balcony canopy. The design keeps the lower veranda open while enclosing living and dining behind lockable doors, and provides five bedrooms, three bathrooms and a separate downstairs study.

**Hosted site:** [https://hfzdnnzl.github.io/rumah-anjung-seri-tanjung/](https://hfzdnnzl.github.io/rumah-anjung-seri-tanjung/)

![Rumah Anjung Seri Tanjung Revision E exterior](revision-e/3d/01-hero-exterior.png)

## Explore Revision E

| Deliverable | Link |
|---|---|
| Design book — 8 landscape pages | [Rumah-Anjung-Seri-Tanjung-Revision-E.pdf](revision-e/Rumah-Anjung-Seri-Tanjung-Revision-E.pdf) |
| Interactive 3D studio | [hosted](https://hfzdnnzl.github.io/rumah-anjung-seri-tanjung/interiors/studio.html) · [source](revision-e/interiors/studio.html) |
| Exterior 3D viewer | [hosted](https://hfzdnnzl.github.io/rumah-anjung-seri-tanjung/3d/index.html) · [source](revision-e/3d/index.html) |
| Dimensioned floor plans | [hosted SVG](https://hfzdnnzl.github.io/rumah-anjung-seri-tanjung/plans/floor-plans.svg) · [source](revision-e/plans/floor-plans.svg) |
| Overview page | [hosted](https://hfzdnnzl.github.io/rumah-anjung-seri-tanjung/) · [source](revision-e/index.html) |
| Left layar elevation | [revision-e/3d/06-left-layar.png](revision-e/3d/06-left-layar.png) |
| Right layar elevation | [revision-e/3d/07-right-layar.png](revision-e/3d/07-right-layar.png) |

**Viewing the 3D models:** open the [hosted Revision E site](https://hfzdnnzl.github.io/rumah-anjung-seri-tanjung/) in a WebGL-capable browser, or clone/download the repository and open `revision-e/interiors/studio.html` or `revision-e/3d/index.html` directly in Chrome. Both are self-contained offline viewers; no server is required. The studio opens on the full exterior and includes cutaways, Room Exhibits, Walk mode (WASD), Daylight/Evening lighting and animated doors. The exterior viewer includes **Left layar** and **Right layar** elevation presets.

The hosted site is published by GitHub Actions from the `revision-e/` directory (`.github/workflows/pages.yml`).

## Revision E at a glance

- **Curved Malay layar roofs:** arched gable ends at left and right of both the lower and upper roofs, with fanlights, woven lattice panels, timber screens, carved bargeboards and upturned finials. The balcony carries a smaller matching layar gable.
- **Five bedrooms and three bathrooms:** a 22.4 m² primary bedroom with private ensuite, three further upstairs bedrooms sharing a hall bathroom, and a downstairs guest room with a lower bathroom.
- **Open veranda, secure rooms:** a 2.20 m front *serambi* and equal 1.60 m left, right and rear verandas surround the house. Living and dining are enclosed; the kitchen has a freestanding fridge with a 2.27 m clear aisle and an L-shaped appliance counter for the microwave, rice cooker, blender and air fryer.
- **Separate downstairs study:** 11.7 m² west-wing room with desk, task chair, bookcase and window-side armchair.
- **Areas:** 223.4 m² enclosed, 94.5 m² open timber veranda and 5.95 m² upper balcony (gross envelopes).
- **Timber intent:** 78% of projected exterior enclosing-wall area is specified as timber framing and boarding, counting window and door openings as non-timber and excluding roofs and open veranda bays. This is a schematic measure by wall area, not by weight or cost.

![Matching Malay layar gables on both roof tiers](revision-e/3d/06-left-layar.png)

## Repository map

| Path | Contents |
|---|---|
| `revision-e/` | **Current design:** exterior shell and roof generator, offline exterior viewer, furnished 3D studio, interior renders, floor plans, 8-page design book |
| `revision-d/` | Previous revision with interior study and balcony (superseded) |
| `revision-c/` | Open lower floor and first-storey roof tier revision |
| `revision-b/` | Compact two-storey cost-reduced revision |
| Root `index.html`, `renders/`, `plans/`, `models/`, `assets/`, `src/` | Original palace-inspired *Rumah Besar Seri Tanjung* concept, preserved for reference |

## Rebuild Revision E

```sh
npm ci
node revision-e/3d/build.mjs                 # bundle exterior viewer
node revision-e/3d/render.mjs                # exterior renders + viewer check
node revision-e/plans/build-plans.mjs        # SVG and PNG floor plans
node revision-e/interiors/build-studio.mjs   # bundle interactive studio
node revision-e/interiors/render-studio.mjs  # room/exterior renders + studio check
node revision-e/build-book.mjs               # print 8-page PDF
```

The render scripts use Google Chrome through `playwright-core`; on macOS they default to `/Applications/Google Chrome.app`. Set `CHROME` to another executable path if needed. The geometry, textures, landscaping and furniture are generated procedurally in the source; no external model or texture downloads are used.

## Concept status

This is a **concept design**, not a construction or trade drawing. Verify structure, roof uplift and rainwater details, stair and guard compliance, egress, wet-room waterproofing and timber durability with a licensed Malaysian architect and engineer before building. The earlier Revision B cost estimate does not apply to the larger Revision E scope; Revision E has not been priced.

---

## Original concept — Rumah Besar Seri Tanjung (preserved)
### A palace-inspired Malay family residence — concept design package

> **“Istana di luar, rumah moden di dalam.”**
> Palace grandeur outside; a warm, modern family home inside.

An original two-storey Malay house concept with **five bedrooms, one study, one kitchen (plus wet kitchen), one dining room and one double-height living hall**. The exterior is a symmetrical, palace-inspired composition of steep tiered roofs, carved *tebar layar* gables, a deep *serambi* and *anjung*, carved balustrades and brass finials. The interior is contemporary and equipped for modern appliances and smart living. Timber leads; concrete does the structural work.

**This is a concept design — not for construction.** See “Limitations & next steps” below.

---

## Start here

| I want to… | Open |
|---|---|
| Explore the house in 3D | **[`index.html`](index.html)** — double-click to open in Chrome, or run `node scripts/serve.mjs` and visit `http://127.0.0.1:4173` |
| Read the complete concept | **[`Rumah-Besar-Seri-Tanjung-Design-Book.pdf`](Rumah-Besar-Seri-Tanjung-Design-Book.pdf)** — 18-page A4 landscape design book |
| See the drawings | [`plans/01-ground-floor-plan.png`](plans/01-ground-floor-plan.png) · [`plans/02-first-floor-plan.png`](plans/02-first-floor-plan.png) · [`plans/03-site-plan.png`](plans/03-site-plan.png) (SVG versions alongside) |
| Use the 3D model elsewhere | [`models/rumah-besar-seri-tanjung.glb`](models/rumah-besar-seri-tanjung.glb) — 52.8 MB, GLB 2.0 |
| See still images | [`renders/`](renders/) — 13 high-resolution views plus a hero PNG |
| Read the detailed brief | [`DESIGN_SPEC.md`](DESIGN_SPEC.md) and the canonical geometry in [`layout.json`](layout.json) |

The interactive viewer is self-contained: it uses local, bundled JavaScript and locally generated textures, with no internet connection or build step required. Direct `file://` opening in Chrome has been verified.

---

## What is in the package

| Path | Description |
|---|---|
| `index.html`, `assets/app.js`, `assets/style.css`, `fonts/` | Interactive 3D viewer (Three.js, bundled locally). Orbit, zoom, pan, 9 guided views, day/dusk, 3D cutaway floor plans with room labels, panel and drawer. |
| `renders/01-hero-exterior.jpg` … `13-dusk-exterior.jpg` | 2560 × 1440 final visualisations: exterior, front elevation, rear, aerial, carved gable detail, Great Hall, dining & kitchen, Master suite, study, family loft, 3D ground & upper plans, dusk. Also `01-hero-exterior.png`. |
| `plans/01-ground-floor-plan.svg` / `.png` | Furnished ground-floor plan, A3 landscape, 1:100. PNG 3508 × 2481. |
| `plans/02-first-floor-plan.svg` / `.png` | Furnished upper-floor plan with void, loft, suites and roof outlines, 1:100. |
| `plans/03-site-plan.svg` / `.png` | Site & landscape plan, 1:250 — driveway, carport, pool, wakaf, planting. |
| `models/rumah-besar-seri-tanjung.glb` | Portable 3D model for review in other software. Validated with `gltf-validator` (0 errors, 1 extension note). |
| `Rumah-Besar-Seri-Tanjung-Design-Book.pdf` | 18-page illustrated concept book: story, architecture, craft, plans, interiors, site, schedule, structure, services and next steps. |
| `DESIGN_SPEC.md` | Written architectural brief, room schedule, materials, structure, climate and MEP strategy. |
| `layout.json` | Canonical room geometry, openings, stairs, railings, furniture and site coordinates used by the plans and 3D model. |
| `book/` | Source HTML/CSS for the design book, plus `qa/` page previews. |
| `plans/build/` | Source generators for the 2D drawings; see `plans/build/README.md` to rebuild. |
| `src/`, `scripts/` | 3D model source, build/server/render/export scripts. |

### Viewer controls

- **Drag** to orbit · **scroll** to zoom · **right-drag** to pan
- **Scene chips** (bottom): Exterior · Rear · Great Hall · Dining & Kitchen · Master Suite · Study · Family Loft · Ground Plan · Upper Plan
- **Dusk** toggles warm evening lighting and lanterns
- **Auto-rotate** slowly orbits in exterior views
- **Ground Plan / Upper Plan** hide roofs and upper storey to show the furnished 3D cutaway, with labels (toggle “Labels”)
- **The concept** opens the full narrative, schedule and download links
- **H** hides / shows the interface (also `?ui=0` in the URL, used for clean renders)

Deep links: `?shot=exterior|front|rear|aerial|detail|hall|dining|master|study|loft|ground|upper`, optional `&dusk=1`, `&ui=0`, `&labels=0`.

---

## The design in brief

### Programme

- **5 bedrooms** — Master Suite, Bedroom 2 and Bedroom 3 upstairs; Guest Suite 1 (elder-friendly) and Guest Suite 2 on the ground floor, each with ensuite.
- **1 study / library** — *Bilik Belajar*, 31.4 m², off the dining room with French doors to the rear verandah and full-height bookcases.
- **1 kitchen + wet kitchen / laundry** — open 33.6 m² kitchen with 3 m island, induction hob, integrated fridge, oven and combi; separate 21.3 m² wet kitchen with gas wok hob, second sink, pantry and laundry.
- **1 dining room** — 37.0 m², 10-seat table, sliding glass doors to the rear verandah.
- **1 living hall** — *Ruang Tamu*, 69.1 m² gross, double height (8–12 m to roof), with staircase, under-stair powder room, loft gallery and garden view.
- **Bonus spaces** — 60.5 m² family loft & gallery, 23.5 m² gym / flex room, 5 ensuites + powder room, upper laundry, two covered verandahs, 68.4 m² three-car carport and a 3.2 × 3.2 m garden pavilion.

### Areas

| | m² | sq ft |
|---|---:|---:|
| Ground floor enclosed | 264.0 | 2,842 |
| Upper floor enclosed | 194.9 | 2,098 |
| **Enclosed total** | **458.9** | **4,939** |
| Covered verandahs & porch | 124.2 | 1,337 |
| **Covered total incl. verandahs** | **583.1** | **6,277** |
| Carport (separate) | 68.4 | 736 |
| Reflecting pool | 31.4 | 338 |
| Indicative site (40 × 47 m) | 1,880 | 20,236 (0.46 acre) |

Site coverage with verandahs ≈ 20.6 %. The 2.7 m² powder room sits within the Great Hall footprint and is not double-counted.

### Palace outside

- **Three-gable front**: a 45° projecting *anjung* gable flanked by 40° cross-gables over the two front bedrooms, with the high main roof and ridge lantern rising behind.
- **Carved gable boards** (*tebar layar*): sunburst medallion, *pucuk rebung* shoots, ketupat-diamond band, ventilation slots; matched on both faces of the main gable.
- **Brass finials** (*gonjong* reinterpreted) at every ridge and gable peak; aged-brass ridge cresting and eave trim.
- **Deep timber serambi** on six carved columns, with a balustrade of closely spaced balusters and brass-studded posts; deep eaves up to 2.8 m.
- **Raised stone plinth** 900 mm above the garden, with bronze ventilation grilles; broad stone steps and lantern pedestals.
- **Charcoal clay-tile roof** (or *belian* shingle) over glulam/steel trusses; exposed porch truss; louvred ridge lantern.

### Modern inside

- **Great Hall**: exposed-timber roof, woven-rattan chandelier cluster, pair of sofas, armchairs, travertine tables, songket rug, carved wainscot, batik/songket-inspired art triptych, stair with carved balustrade and brass nosings.
- **Dining & kitchen**: 3.4 m merbau table for ten, linear brass pendant, 3 m island with induction hob and prep sink, 4 m appliance/cabinet wall, two ovens, integrated fridge, slim extractor; separate wet kitchen with gas hob, second sink, pantry, laundry.
- **Master / Bedroom 2 suites**: king beds with upholstered headboards, timber-slat feature wall, reeded wardrobes, dressing rooms, spa ensuites with rain showers, floating vanities, brass fittings.
- **Study**: floor-to-ceiling bookcases, 2 m desk, library ladder, reading chairs, garden doors.
- **Family loft**: media wall, bar pantry with wine fridge and coffee machine, deep sofa, window seat, woven pendants, exposed trusses.
- **Gym / flex room**, laundry, ensuites, powder room and utility spaces all fitted out in the 3D model and plans.
- **Materials**: ivory limewash, merbau/balau, dark chengal, charcoal roof tile, granite, aged brass, emerald, terracotta, cream linen, rattan.

### Tropical & structural strategy

- **Hybrid structure**: RC pad footings, stump columns, plinth, columns, beams and slabs; glulam/steel roof trusses; timber cladding, screens, floors and joinery. Concrete carries loads and moisture; timber gives character.
- **Passive cooling**: 0.9 m raised floor, deep eaves and verandahs, east–west long axis, cross-ventilation, ceiling fans, double-height stack effect, ridge lantern, shaded openings, thermal mass limited to plinth/wet cores.
- **Water**: 5,000 L rainwater tank for irrigation, rain garden, permeable paving, reflecting pool and lotus.
- **Modern services**: concealed VRV AC, smart lighting/AC/fans, CAT6, security, leak/smoke sensors, 3-phase supply, RCBOs, solar PV + battery ready, EV charger, water filtration.
- **Fire & safety**: 1-hour separations at wet kitchen/carport, interconnected alarms, emergency lighting, 1.05 m balustrades with ≤100 mm openings.

### Site

Indicative **40 × 47 m** lot (1,880 m² / 0.46 acre): 26 m front setback, 9 m sides, 6.8 m rear. Formal front garden with axial reflecting pool and fountain; 7.6 m west-side drive to a three-car carport; east garden walk; rear garden with *wakaf* pavilion, fruit and ornamental planting; rainwater tanks and herb beds screened beside the wet kitchen. Rotate/mirror for the actual site and run a sun/wind study.

---

## How this was made

Everything is generated from code in this package; no external stock models, images or textures are used.

- **3D**: Three.js (r170), procedurally modelled architecture, interiors and landscape. Textures (wood, stone, roof tile, songket rug, carved gable ornament, foliage, water) are generated at runtime on `<canvas>`. The scene is batched by material → roughly 1.37 M vertices and ~10 k source geometries. The world is mirrored in X so that 3D views, 3D cutaways and 2D plans share the same orientation: **front/south at the bottom, x to the right** (study and Guest Suite 1 on the left; kitchen and wet kitchen on the right; stairs on the right of the hall; carport on the left).
- **2D plans**: generated by the `plans` teammate with a custom Node/SVG drawing kit and rendered at 3508 px via Playwright + Chrome; fonts embedded in the SVGs.
- **Design book**: HTML/CSS print layout rendered to PDF with Playwright + Chrome.
- **Renders**: headless Chrome via Playwright, GPU-accelerated WebGL, 2560 × 1440.

### Rebuild commands

```bash
# one-time dependencies (already installed in this workspace)
npm install

# edit / rebuild the 3D viewer
node scripts/build.mjs                  # bundles src/main.js -> assets/app.js (IIFE)
node scripts/serve.mjs                  # http://127.0.0.1:4173 (not needed for direct index.html)

# re-render still images (server must be running)
node scripts/render.mjs
# re-export GLB
node scripts/export-glb.mjs
# rebuild the design book PDF + page previews
node scripts/build-book.mjs

# rebuild the 2D plans
cd plans/build && node render.mjs
```

`scripts/build.mjs` uses esbuild; `scripts/*.mjs` use `playwright-core` with the local Chrome application.

---

## Verification performed

- Interactive viewer loads in Chrome with no page errors; direct `file://` open verified; UI flow tested: view chips, plan mode, label toggle, design-notes panel, back to exterior, dusk, concept drawer, Escape close.
- Final renders saved at 2560 × 1440; hero PNG also supplied.
- 2D sheets: XML-valid SVGs with embedded fonts, 3508 × 2481 PNGs, checked at high-resolution crops by the plans teammate; orientation and room labels match the 3D cutaways.
- GLB validated with `gltf-validator`: **0 errors**, 1 warning (`EXT_materials_bump` not validated) and informational notes; loads and exports from the live scene.
- Design book: 18 pages, 297 × 210 mm landscape, 33+ MB, page previews checked for text clipping; all page layouts fit after corrections.
- Area arithmetic checked against `layout.json` and `DESIGN_SPEC.md`: ground 264.0 + upper 194.9 = 458.9 m² enclosed; covered 583.1 m²; carport 68.4 m² (7.6 × 9.0 m).

### Known limitations & deliberate simplifications

- **Concept only.** No structural calculations, statutory submissions, geotechnical data, drainage design, fire-engineered strategy, cost plan or authority approvals are included. Appoint a registered architect (LAM) and engineers before construction; verify setbacks, plot ratio, height, fire, accessibility and services for the actual site.
- **Indicative site.** Lot size, setbacks and orientation are assumptions based on the brief; the plan can be mirrored/rotated and should be tested with a real survey, levels, access and sun/wind study.
- **Stylised 3D.** Foliage, vehicles, fabrics and carved ornament are procedural and illustrative, not photographic or fabrication-ready. Carving patterns and joinery profiles need joinery-shop drawings and mock-ups.
- **Minor 2D/3D differences.** The 3D adds a built-in wardrobe and extra decor to Bedroom 3, a slightly deeper carport roof (9.4 m vs 9.0 m in the plan), a bar/cabinetry arrangement in the loft and illustrative garden planting (including two west-side trees relocated by the plans teammate into the garden buffer so they do not sit in the driveway). The 2D plans are canonical for room geometry, areas and the accommodation schedule; the 3D is canonical for design intent and experience. The upper-floor plan’s roof outlines are indicative.
- **Carport & water features** are interpreted landscape/flexible areas: 68.4 m² three-bay carport, 5,000 L rainwater storage, rain garden, herb beds and a 3.2 × 3.2 m *wakaf* pavilion.
- **GLB orientation.** The root node carries a negative X scale (`[-1, 1, 1]`) so the model matches the orientation of the plans. Most glTF viewers (Three.js, Blender, Babylon) handle this; if your viewer shows inverted faces or mirrored labels, apply/flip X scale on import.
- **Units & areas.** Areas are nominal, measured to room boundary faces in `layout.json`, not re-measured from wall centre-lines; wall thicknesses are diagrammatic.

### Next steps before construction

1. Site survey, levels, geotechnical investigation and flood/drainage review.
2. Appoint architect and C&S, M&E and landscape consultants; develop permit and construction drawings.
3. Sun/wind study; finalise orientation, eaves, shading and cross-ventilation.
4. Cost plan and bill of quantities; select timber species, roof tile and appliance/joinery packages; confirm long-lead items.
5. Mock-ups: carved gable screen, railing panel, column capital, full-height window and roof-edge junction.
6. Timber treatment/termite strategy and maintenance cycle; wet-area waterproofing and roof-junction details.
7. Finalise M&E and smart-home design: load schedule, solar/EV, tank, grease trap, AC routing, drainage and security.

---

## Precedents & references

Precedents were consulted for cultural vocabulary only. **Seri Tanjung is an original composition and not a replica of any specific palace.**

- Istana Kenangan / Perak Royal Museum — two-storey timber palace, raised on posts, long windows, multiple roof ridges; Arkib Negara Malaysia: [Istana Kenangan](https://pustakailmu.arkib.gov.my/index.php/ms/pustaka-ilmu/mercu-tanda/istana-kenangan)
- Istana Seri Menanti, Negeri Sembilan — Malay palace vocabulary of *serambi*, raised platform and roof finials; conference paper on Malay palace architecture: [Heritage Lab, KAED, IIUM (PDF)](http://discol.umk.edu.my/id/eprint/8827/1/EPROCEEDING%20ISONH%202018.pdf)
- Vernacular vocabulary: *bumbung panjang*, *serambi*, *anjung*, *tebar layar*, *gonjong*, *kelarai*, *rumah ibu* — as documented in the sources above and in Malaysian heritage literature.
- Typefaces: Cormorant Garamond and Manrope (SIL Open Font License), bundled locally from `@fontsource`.

---

*Package prepared December 2026. All plans, 3D visualisations, model and written content in this folder were generated for this concept brief.*
