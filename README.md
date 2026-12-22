# The Signal Intercept — Bevacizumab

A responsive, static interactive 3D science explainer built for the Dr. Reddy’s Design Intern assignment.

## Run locally
Serve this folder with any static HTTP server (or open `index.html` directly in a modern browser). No build step, backend, API key, or sign-in is required.

## Deploy free
1. Upload the contents of this folder to a GitHub repository.
2. Import the repository into Vercel.
3. Keep Framework Preset as **Other**, Build Command empty, and Output Directory `.`.
4. Deploy. All 3D visuals and the Three.js WebGL simulation are bundled locally.

## Files
- `index.html` — page structure, content, 3D visual stages, and accessible controls
- `styles.css` — dark scientific navy visual system, responsive layout, and reduced-motion styling
- `script.js` — navigation, hero particle canvas, hotspot/anatomy interactions, mechanism toggle, and timeline UI
- `js/mechanism-3d.js` — self-contained Three.js real-time interactive 3D mechanism-of-action simulation
- `js/infusion-3d.js` — self-contained Three.js continuous cinematic 3D IV infusion & bloodstream animation
- `assets/` — locally optimized 3D WebP + JPEG/PNG visual assets

## Scientific note
This is a simplified educational explanation, not medical advice. Illustrations and real-time 3D models are conceptual, not to scale, and do not represent verified atomic structures or commercial drug packaging. Bevacizumab binds VEGF-A (not VEGFR-1 or VEGFR-2), reducing VEGF-driven receptor activation and angiogenesis. Clinical indications and dosing vary.

## References
- DailyMed: Avastin prescribing information
- National Cancer Institute: Bevacizumab drug dictionary
- Ferrara et al. (2004), *Nature Reviews Drug Discovery*
- Ferrara (2002), *Nature Reviews Cancer*
