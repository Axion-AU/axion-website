# Homepage block provenance

Both adaptations are MIT-licensed. No original demo imagery, premium source, or new runtime dependency is included. The current homepage remains server-rendered.

## Shadcn Space Blog 01

- Source: https://github.com/shadcnspace/shadcnspace/blob/main/src/components/shadcn-space/blocks/blog-01/blog.tsx
- Source blob SHA: `b13819441018319fe8c7d0979b32f8fb49f6dbcf`
- Licence: https://github.com/shadcnspace/shadcnspace/blob/main/LICENSE
- Licence blob SHA: `22ad3a2f40d761513dd54efa29e61039a0468e95`
- Adaptation: Retained the header and featured-first responsive four-column composition. Converted JSX to Astro, replaced demo content with the existing EmDash data, omitted the original photographs and entrance animation, applied Axion's existing tokens and retained direct article links.

```text
MIT License

Copyright (c) 2026 Shadcn Space

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## Tailark Dusk Stats 02 (Radix registry)

- Source: https://github.com/tailark/blocks/blob/main/registry/bases/radix/dusk/blocks/stats/two.tsx
- Source blob SHA: `69eead38831a4b85d4c4c79408beda73e08f8172`
- Licence: https://github.com/tailark/blocks/blob/main/LICENCE.md
- Licence blob SHA: `f0c4ab1d5ce5c7c958b70d4958fc3dc8c96dd4c4`
- Adaptation: Retained the three-column ruled statistics composition and oversized figures. Converted JSX to Astro, used the existing GitHub snapshot, adjusted spacing to match Axion, and retained a redesigned version of the existing contribution feed.

```text
MIT License

Copyright (c) 2025 Irung

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Venture portfolio

Adapted from Axion's internal Round 5 B08 G2 design, as selected by the founder. The composition uses the staggered 7/5 and 5/7 desktop grid, clipped lower corners and product marks. It stacks on mobile. The homepage continues to use the existing venture data and project links.

Brand sources:

- Nexus: `#00FF88` (Volt / Nexus Green), verified in https://github.com/Axion-AU/Nexus/blob/main/src/styles.css (blob `69fca412b22d8398578c5527d2d7943391140158`) and the Nexus redesign document.
- Zetto: `#D94032` (Vermillion), verified in https://github.com/Axion-AU/zetto/blob/main/product/styles.css (blob `36be064f4789fd152d483cd60f51472bfc1890c7`) and the branding strategy.
- Forge: `#8B452C` (deep copper), selected for the homepage following the founder's colour direction. The current prototype uses amber; this is not an upstream brand token.
- Transport Inequality Engine: `#125E68` (deep teal), a new homepage palette choice. Not an established product brand colour.

The transport line motif is illustrative, not a data visualisation.

## Venture logo assets

- Zetto: existing katakana favicon extracted without visual modification from https://github.com/Axion-AU/zetto/blob/main/product/index.html (blob `63f80c734e8e7afbcded22adff9265c17da5578d`).
- Nexus, Forge and TIE: new original SVG mark concepts for the homepage, using the palette documented above. These are proposed identities for founder review, not claims of previously established logos. Product repositories remain unchanged.

## Assessment and work sections

The assessment section borrows the subtle left-side navy wash from the founder-provided Round 5 B06 G1 reference. Existing service descriptions, pricing and destinations are retained. The orange panel is replaced by a transparent text column so the background remains visible; no new dependencies are required.

Selected engineering work now groups the verified Fusion systems alongside separately labelled MagnetLab prior professional experience, with a link to the earlier engineering archive. MagnetLab is not presented as an Axion client. Transport Inequality Engine is retained in the venture portfolio instead of duplicated here. Sources: src/content/work/fusion-engage.mdx, src/content/work/fusion-signal.mdx, src/data/ventures.ts, src/pages/about.astro. No new client relationships or outcomes are asserted.

## SLC typography and shared motion

The SLC page retains its oversized full-width typographic identity and chapter maximum font sizes. Motion 12.43.0, MIT licensed, is now a direct dependency pinned to the version already present in the lockfile. Its framework-neutral animate, inView, stagger, hover and scroll APIs drive masked type entrances, staggered diagrams and editorial sections, card interactions, transport route drawing and the SLC scroll-progress indicator. The existing hero canvas and native disclosure behaviour remain independent. Static content remains visible without JavaScript; navigation and preference changes cancel animations and restore original styles. Browser-native accordion transitions have progressive fallbacks. See https://motion.dev/docs for upstream APIs. Source-level tests cover the dependency lock and lifecycle; browser visual and functional verification remain required.
