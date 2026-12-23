# Wisdom Connection Initiative landing site

Standalone static site for `https://wci.wisconnect.coop/`, deployed as its own Railway service. Root directory: `/sites/wci`. Dockerfile serves `public/` with Caddy on `$PORT` (8080 by default). Health check: `/healthz`.

Navigation supports `#land`, `#capital` and `#communities`, including the destinations prepared on the main WisConnect homepage. This site has no backend, form submissions or private environment variables. Contact links go to the main WisConnect site.

All project photographs and concept renderings were supplied in Elizabeth Carter’s December 22, 2026 emails. See `image-sources.json` for the mapping; originals and email provenance remain in the main workspace’s source-image folder and manifest. WebP copies preserve the source images, with the HEIC photograph converted and resized for web use. Concept renderings are labeled as proposed development. Copy follows Mitchell’s supplied WCI and Communities descriptions and Elizabeth’s existing approved Roseland/Capital copy.

Preview: `python3 -m http.server 4173 --bind 127.0.0.1 --directory sites/wci/public` from the repository root. This previews content; Caddy adds production headers and `/healthz`.

Keep this service separate from the main WisConnect application. Deploying this site does not deploy the uncommitted Next.js/admin migration.

## Visual and motion direction — December 23, 2026

Mitchell requested inspiration from https://dwell.au/: large spatially arranged display type, centered imagery, generous negative space and gradual scroll transitions. The implementation retains WisConnect's Cash Sans family and reuses the existing homepage's white/sky-blue/lilac, sage and invitation background washes from `app/homepage-refresh.module.css`; it does not reuse Dwell's assets, copy, fonts or scrolling implementation.

Motion uses locally vendored GSAP 3.15.1 and ScrollTrigger, sourced from the existing project's installed package. Heading words reveal through masks, the introduction resolves as it enters view, photographs arrive gradually and the hero photograph moves gently within its frame. Native scrolling and anchor links are retained. Reduced motion skips all GSAP animation, and all content remains visible when JavaScript is disabled. Production CSP permits scripts only from this site's origin. See `public/vendor/README.txt` for library provenance.
