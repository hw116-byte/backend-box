# Backend Box V19

[3D model](https://hw116-byte.github.io/backend-box/?view=model) · [Skull interface](https://hw116-byte.github.io/backend-box/?view=skull) · [Drawings](https://hw116-byte.github.io/backend-box/?view=drawings) · [Dogbone](https://hw116-byte.github.io/backend-box/?view=dogbone) · [Downloads](https://hw116-byte.github.io/backend-box/?view=downloads)

## Sheep skull comparison

The [viewer](https://hw116-byte.github.io/backend-box/?view=skull) opens on one enclosure, step side down. The names describe the face toward the skull. The three plates, planar lid and board stack keep their original positions in the enclosure.

- [**Step side down**](https://hw116-byte.github.io/backend-box/?view=skull&angle=section) shows a simulated pocket only beneath the short projection. The rest of the reference surface is unchanged. Select **Pocket** to lift the enclosure.
- [**Flat side down**](https://hw116-byte.github.io/backend-box/?view=skull&v=flat&angle=section) puts the flat lid against the uncut reference surface. The step faces out. Select **Lift** to see the surface beneath.
- **Section** compares the original edges and rounded edges lengthwise or across plate C. The red line traces an ideal taut sheet in the section plane. The tan fill indicates the exterior surface only. The dashed line shows the original profile where the pocket is drawn.
- **Whole skull** puts the assembly in context.
- [**Screw**](https://hw116-byte.github.io/backend-box/?view=skull&angle=screw) shows an example screw and pad on the bench.

[Compare both profiles on one sheet](v19/downloads/V19_Outer_Profile_Review.pdf) · [Bench models and notes](v19/downloads/V19_Bench_Review.zip?shape=roll5)

The proposed skin-facing contour rounds the upper edges to a 5 mm radius. It adds 2.10 mm above the housing and on each side. With the flat lid down, two tangent arcs smooth the outward step. The bench ZIP includes each contour as a separate STEP solid in the matching assembly coordinates. Attachment, material and physical fit remain unresolved.

The viewer uses a simplified scan of one specimen. A rigid plane leaves local gaps on the curved surface. The simulated bends are illustrative, with up to 0.93 mm of modeled clearance under the end pads. The scale bar measures distances in the viewing plane. This study does not establish tissue response, pressure, bone thickness or fixation. No hardware has been selected. For bench review only. Do not use these models in animals.

## Thin dogbone wings

[Review drawing](v19/downloads/V19_Dogbone_Review.pdf?fit=10) · [Dogbone STEP](v19/downloads/V19_Dogbone_Review_only.step?fit=10) · [Bench models](v19/downloads/V19_Bench_Review.zip?shape=roll5)

Each **10.00 mm wing includes its round pad**. The strip is 0.40 mm thick throughout. The drawing and STEP files show the unbent strip. The overall length is 45.14 mm across a 25.14 mm housing. Bending changes the projected span. The simulated skull surface and bent plates appear only in the viewer and profile drawing.

| Unbent strip | Dimension |
|---|---|
| Width through the housing | 3.40 mm |
| Width at the narrow section | 2.40 mm |
| Wall to start of flare | 5.00 mm |
| Wall to outer hole center | 7.80 mm |
| Outer hole centers | ±20.37 mm from center, 40.74 mm apart |
| Pad diameter | 4.40 mm |
| Inner hole centers | ±5.33 mm |
| Four plain through holes | Ø1.80 mm |

The generic pan head sits on top of the flat strip. The illustration uses a 3.00 mm head diameter, 0.70 mm head height and a 1.50 mm maximum shank diameter to show nominal clearance. A 2.00 mm shank cannot pass through a 1.80 mm hole. No bone engagement is modeled.

The round ends cannot slide through the original closed slots. The stepped fixture opens from above and has six loose wall pieces. Their retention remains unresolved. The flat housing opens at the lid. The dummy loading path collides with V7 components in CAD. The alternate approach in the review ZIP leaves only 0.035 mm above strip C and assumes the lowest ASIC DF40 is absent. Physical assembly, achievable bends and load capacity remain unverified.

## Original V19 bench kit

The [original strips](v19/downloads/V19_Dogbone.pdf) measure 45.14 × 3.40 × 0.40 mm. Their outer holes are 32.00 mm apart, 3.43 mm beyond each housing wall. The original kit, standalone 3D model, section drawings, comparison PDF and unsliced print plates retain this layout. The housing measures 25.14 × 51.80 mm and keeps the V7 board positions.

Compare the [flat](https://hw116-byte.github.io/backend-box/?v=flat) and [stepped](https://hw116-byte.github.io/backend-box/?v=pocket) models with the dummy. [Drawing 14](https://hw116-byte.github.io/backend-box/?view=drawings&sheet=14) shows the clearance above strip C.

The website is static. Serve the project root with an HTTP server to preview changes. The archive preserves [V17](https://hw116-byte.github.io/backend-box/v17.html), [V15](https://hw116-byte.github.io/backend-box/v15/), [V11](https://hw116-byte.github.io/backend-box/v11/) and [V10](https://hw116-byte.github.io/backend-box/v10/).

## Skull references and credits

Skull of an adult female Ovis aries, specimen UM_RR_2331, M3#1808
https://morphomuseum.com/specimenfiles/view/1808
https://doi.org/10.18563/m3.sf.1808

A. Hemelsdaël, R. Lebrun, C. Guintard, S. Jiménez-Manchón, C. Mureau, M. Jeanjean, A. Guignet and A. Evin (2025). “3D models related to the publication: Skull and Inner Ear Morphometrics in Sheep and Goats: Species and Breed Differentiation with Bioarchaeological Applications.” MorphoMuseuM e280.
https://doi.org/10.18563/journal.m3.280

With thanks to the Institut des Sciences de l’Évolution de Montpellier (ISEM), Université de Montpellier, France, for curating the physical specimen.
The skull mesh and derived visualizations are available under CC BY-NC 4.0, for noncommercial use with attribution.
https://creativecommons.org/licenses/by-nc/4.0/
https://www.morphomuseum.com/faq

The original micro-CT surface was reoriented using its paired landmarks. A simplified copy is used for the interactive rendering. Enclosure overlays and display colors are illustrative. Neither the authors nor the collection are represented as endorsing the device or its placement.

Sheep Cranium, 36.99, RISD Nature Lab (2021), Sketchfab. Original unmodified preview and embedded viewer, CC BY 4.0.
https://sketchfab.com/3d-models/sheep-cranium-9c5119ed83414d5db68462b5e5344dd9
https://creativecommons.org/licenses/by/4.0/
