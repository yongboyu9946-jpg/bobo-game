# BOBO likeness reference and delivery gate

**Canon**: `/assets/textures/bobo-portrait.jpg`, the original 768 × 1024 portrait (SHA-256 `8d5c24f27fecf21223b07490eccd21af125a8a7a7d0e1b2fba953b2a3ae9d987`). The generated reference sheets are interpretations of that portrait for model production only. They are 2D references, not screenshots of a game model or evidence of likeness acceptance. The portrait does not establish the back of the head or unseen proportions; review those as inferred design choices.

Key comparison points: narrow angular jaw and natural chin, upper cheekbone silhouette, narrow dark eyes under defined brows, restrained nose projection, mouth shape, cheek beauty mark, layered silver fringe and darker roots, realistic adult proportions. Compare under diffuse neutral light first; only then under café daylight, gym light and sea rim light. Do not use a generic avatar or transfer the reference photo onto a plane. If the real asset is not accepted, do not ship an actor stand-in.

Generated sheets (not world assets): [full-body turnaround](bobo-turnaround-modeling-reference.jpg) and [facial close-ups](bobo-face-modeling-reference.jpg). Both were produced with the built-in reference-guided image tool using the portrait as the only identity input. Exact reference generation prompts are retained in `prompts.md`.

## Deliverable contract

A self-contained binary glTF 2.0 with realistic face/hair/body geometry, skinned humanoid rig including fingers, facial morphs or verified equivalent controls, material maps, and stable named animation clips: Breathe, Blink, Look, Turn, Smile, Walk, Sit, Pickup, Drink, Train, Reach, Embrace, Farewell. Lip sync needs time-aligned visual mouth cues, not merely a generic repeated open-mouth action. Boots/clothing and foreground collision must behave in all three environments. Keep one head identity when swapping clothes. Retain legal source/redistribution evidence for any base, textures, rig, and animation library. Document deliberate variation from the photos.

Start mobile review with a single candidate of no more than 120k triangles and 20 MB; these are budget guards rather than a quality guarantee. Accept or revise after native device profiling. Retain source editable files before optimizing. Use `blender -b --factory-startup --python-exit-code 1 --python v13/tools/character-review.py -- /absolute/path/bobo.glb /tmp/bobo-likeness-review` for mechanical checks and actual neutral-light camera images. Review hands, face geometry, expression and continuity manually; the script cannot verify identity or performance.

## Access check

- This workspace can import/export glTF with Blender 4.3.2 and render on CPU; no exposed CUDA/DRM GPU was found.
- [Meshy free-plan documentation](https://help.meshy.ai/en/articles/15696428-what-is-included-on-the-free-plan) says textured/high-tier export is gated. [Tripo plan documentation](https://www.tripo3d.ai/product-doc/studio/getting-started/pricing-credits) conditions their full commercial usage/ownership claims on qualified products and private setting. No authorized provider workspace or paid credits were supplied, and no reference was sent to either vendor.
- [TripoSR](https://stability.ai/news-updates/triposr-3d-generation) has MIT code and weights, but single-image static object geometry is not a substitute for a full silhouette, a body/facial rig, or verified identity. [MakeHuman's licensed CC0 core meshes](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md) are a possible starting topology, not a likeness.
- Accept a legitimately deployable custom BOBO handoff, or arrange an authorized private production pipeline for the supplied reference. The current repository does not contain an approved V13 character.
