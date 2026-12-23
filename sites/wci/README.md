# Wisdom Connection Initiative landing site

Standalone static site for `https://wci.wisconnect.coop/`, deployed as its own Railway service. Root directory: `/sites/wci`. Dockerfile serves `public/` with Caddy on `$PORT` (8080 by default). Health check: `/healthz`.

Navigation supports `#land`, `#capital` and `#communities`, including the destinations prepared on the main WisConnect homepage. This site has no backend, form submissions or private environment variables. Contact links go to the main WisConnect site. Deploying this service does not deploy the separate Next.js/admin migration.

All seven project photographs and architectural renderings were supplied in Elizabeth Carter’s December 22, 2026 emails. See `image-sources.json` for the mapping; originals and email provenance remain in the main workspace’s source-image folder and manifest. The hero uses a 1600×2133 derivative of the supplied HEIC building photograph, in a separate image frame. The smaller aerial photo is placed at a suitable size in the Land section. Concept renderings are labeled as proposed development. No stock substitutes or generative image changes were used.

The visual direction follows Mitchell’s request for an editorial feel inspired by https://dwell.au/ and the existing WisConnect homepage canvas. Display serif type pairs with Cash Sans body copy, the homepage’s sky-blue/lilac/sage backgrounds, dark readable text, opaque navigation and labeled high-contrast actions. No Dwell assets, fonts, code or marketing copy are reused. Main WCI/Capital/Communities copy follows Mitchell’s supplied wording; Roseland plans follow Elizabeth’s existing approved content.

The header matches the main homepage’s full-width white navigation, seal-and-wordmark sizing, 16px Cash Sans links, Contact and purple Membership actions, condensed desktop navigation and mobile drawer. WCI section links are retained. The drawer supports Escape, keyboard focus containment, scroll locking, section navigation and responsive dismissal; the unenhanced mobile header keeps native section links available without JavaScript.

Motion uses locally vendored GSAP 3.15.1 and ScrollTrigger from the existing installed dependency. Heading words and images reveal on entry; the hero photo has restrained movement inside its frame. The community gallery supports native horizontal scrolling, previous/next controls and arrow keys. Native page scrolling and anchors remain intact. Reduced motion disables GSAP animation; all content remains visible without JavaScript. Production CSP permits same-origin scripts only. Library provenance is in `public/vendor/README.txt`.

CSS and application script URLs carry an explicit revision query. Bump that revision whenever either file changes. Caddy also sends `Cache-Control: no-cache` for HTML/CSS/JS so browsers revalidate future changes; unchanged image assets retain their cache policy.

Preview from the repository root: `python3 -m http.server 4173 --bind 127.0.0.1 --directory sites/wci/public`. This previews content; Caddy adds production headers and `/healthz`.
