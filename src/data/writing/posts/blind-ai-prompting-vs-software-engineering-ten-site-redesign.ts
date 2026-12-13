import type { Post } from '../types';

const post: Post = {
  slug: 'blind-ai-prompting-vs-software-engineering-ten-site-redesign',
  title: 'Blind AI prompting vs software engineering across 10 small-business sites',
  description:
    'What happens when you replace a single-prompt AI template with engineering judgement, verified contact data, and automated browser QA across 10 Australian trade sites.',
  date: '2026-12-13',
  category: 'Case Study',
  readingMinutes: 7,
  targetQuery: 'AI generated website quality engineering case study',
  ogImage: '/images/writing/tradie-redesign/emergency-plumber-after-desktop.jpg',
  faq: {
    heading: 'Questions about the 10-site redesign comparison',
    headingId: 'tradie-redesign-faq-heading',
    intro:
      'Why plain HTML stayed, what broke in the original generated templates, and what this comparison proves and does not prove.',
    items: [
      {
        question: 'Why not rebuild the 10 trade websites in React, Next.js, or Tailwind?',
        answer:
          'Each business only needs a clear single-page presence that helps a local customer call or request a quote. Keeping plain HTML with a 10,000-byte shared stylesheet and a 5,499-byte JavaScript file avoids node_modules, build pipelines, and ongoing dependency maintenance while scoring 94 to 100 on Lighthouse Performance on 21 of 22 runs.',
      },
      {
        question: 'Did fixing the visual design require AI-generated photography?',
        answer:
          'No. We generated six test hero images while exploring visual options and left all six out of the finished sites. Bespoke AI image generation adds marginal cost and often misrepresents completed trade work. Typography, 60-30-10 colour hierarchy, spacing, and four verified client logos carried every layout instead.',
      },
      {
        question: 'What broke in the original AI-generated sites that HTML syntax checks missed?',
        answer:
          'Valid HTML still hid an 11-digit broken tel: link underneath a 10-digit mobile number on a roofing preview, an NXDOMAIN email address that bounced on an electrical preview, a footer promise for online estimates with no form behind it, footer text contrast at 2.88:1 against WCAG AA 4.5:1, and 40 em dashes across 10 identical layouts.',
      },
      {
        question: 'What role did humans play versus coding agents and scripts?',
        answer:
          'A human engineer (Ethan Cornwill) set architectural bounds: zero framework packages, zero generated stock photos, exact factual verification, and attribution restraint. Coding agents and verification scripts handled domain research, layout authoring, CSS contrast checks, CDP viewport inspection at 320px and 390px, and Lighthouse runs across all 11 routes.',
      },
      {
        question: 'Does this comparison prove higher rankings or conversion rates?',
        answer:
          'No. The 10 preview sites carry noindex, nofollow directives and have not been tested against live organic traffic or paid campaigns. What the evidence proves is the measurable gap in correctness, accessibility (100 across all 22 runs), broken contact path removal, editorial discipline, and architectural restraint between v2.1 and v3.',
      },
    ],
  },
  blocks: [
    {
      type: 'callout',
      label: 'Summary answer',
      text: 'A single AI prompt produced ten valid HTML pages for Melbourne trades that still shipped broken phone links, a dead email domain, a non-functional quote promise, and 2.88:1 footer contrast. Applying engineering judgement, domain verification, and headless browser QA fixed all ten using plain HTML, one 10,000-byte stylesheet, and one 5,499-byte JavaScript file.',
    },
    {
      type: 'h2',
      text: 'Why valid HTML still lost customers',
    },
    {
      type: 'p',
      text: 'Most critiques of AI-generated websites stop at visual polish. In commercial delivery, the sharper failure mode is operational: pages that pass syntax checks and look tidy on first load while quietly dropping phone calls or quote requests.',
    },
    {
      type: 'p',
      text: 'In late 2026, our internal pipeline generated ten single-page preview sites (v2.1, archived at commit 300873a in github.com/Axion-AU/tradie-spec-demos) for Melbourne trades across plumbing, electrical, roofing, paving, concreting, and landscaping. Every file was compact (4,164 to 5,326 bytes; 45,554 bytes total) and rendered fast. Auditing them as both a homeowner and a business owner exposed four defects immediately:',
    },
    {
      type: 'ul',
      items: [
        'One template wearing ten accent colours: every site rendered the same header, pill strip, button pair, and service list with a single CSS variable (--a) changed. An emergency night plumber looked identical to a daytime landscaper.',
        'Broken contact paths behind readable copy: five sites omitted the +61 country prefix on tel: links, one roofing site carried an 11-digit misdial inside its tel: href below a 10-digit display number, and an electrical site promoted an email domain returning NXDOMAIN.',
        'Promises with no UI behind them: one roofing preview stated "Online estimates available" in static copy while providing zero form fields or action.',
        'Accessibility and copy tells: every footer set muted text in #8a929e on #f7f5f0 (2.88:1 contrast, failing WCAG AA 4.5:1), placed <header> inside <main>, omitted favicons and JSON-LD, and shipped 40 em dashes across ten short pages.',
      ],
    },
    {
      type: 'p',
      text: 'All public comparisons below are anonymised. Real business names, phone numbers, director names, street addresses, email domains, and uploaded logos from the prospects have been replaced with synthetic identifiers so anyone can inspect the code and live screenshots safely.',
    },
    {
      type: 'h2',
      text: 'Measured before and after across all 10 sites',
    },
    {
      type: 'p',
      text: 'Figures below come directly from comparing the archived v2.1 baseline (commit 300873a) against the engineered v3 rebuild (commit d6ab1e9), backed by Python DOM checks, Chrome DevTools Protocol checks at 320px and 390px, and 22 desktop and mobile Lighthouse runs across all 11 routes (10 sites plus index).',
    },
    {
      type: 'table',
      headers: ['Metric', 'Blind AI baseline (v2.1)', 'Engineered rebuild (v3)'],
      rows: [
        ['Per-page HTML payload', '4,164 to 5,326 B (avg 4,555)', '9,520 to 18,422 B (avg 12,466)'],
        ['Shared styling and scripts', '0 shared files', 'foundation.css (10,000 B) + site.js (5,499 B)'],
        ['Runtime npm dependencies', '0', '0 (no framework, no build step)'],
        ['Existing client logos reused', '0 of 10 sites', '4 logos trimmed and shipped (93,048 B total)'],
        ['AI-generated photography shipped', '0', '0 (6 test concepts generated and excluded)'],
        ['Lowest checked token contrast', '2.88:1 (footer), 5.58:1 (muted body)', '6.53:1 to 8.67:1 minimum across 10 sites'],
        ['<header> outside <main>, skip link, favicon, JSON-LD', '0 of 10 sites', '10 of 10 sites'],
        ['Em dashes (U+2014) across all text', '40 across 10 pages', '0 across 10 pages'],
        ['Horizontal overflow at 320px and 390px', 'Not tested', '0 overflow across all 11 routes (CDP)'],
        ['Lighthouse Accessibility and SEO', 'Not tested', '100 / 100 on all 22 runs (Perf 94-100 on 21/22; one mobile cold-font run 71)'],
      ],
    },
    {
      type: 'h2',
      text: 'Four anonymised comparisons from v2.1 to v3',
    },
    {
      type: 'compare',
      title: '1. After-hours emergency plumber (urgency-first dispatch)',
      tag: 'Urgency hierarchy',
      beforeHref: '/writing/tradie-redesign-snapshots/emergency-plumber-before.html',
      afterHref: '/writing/tradie-redesign-snapshots/emergency-plumber-after.html',
      beforeNote:
        'Shared the same calm daytime layout as a landscaper, buried emergency dispatch below generic bullets, and failed WCAG footer contrast at 2.88:1.',
      afterNote:
        'Switched to a dark navy header (#0B1320) with safety-amber call triggers, immediate burst-pipe triage above the fold, E.164 tel:+61400000102 parity, and a sticky mobile call bar for 1 am stress.',
      desktopBefore: {
        src: '/images/writing/tradie-redesign/emergency-plumber-before-desktop.jpg',
        alt: 'Anonymised Before desktop view of emergency plumber template with light neutral layout and 2.88:1 footer contrast',
        width: 960,
        height: 675,
      },
      desktopAfter: {
        src: '/images/writing/tradie-redesign/emergency-plumber-after-desktop.jpg',
        alt: 'Anonymised After desktop view showing dark navy dispatch header, safety amber call CTA, and emergency checklist',
        width: 960,
        height: 675,
      },
      mobileBefore: {
        src: '/images/writing/tradie-redesign/emergency-plumber-before-mobile.jpg',
        alt: 'Anonymised Before mobile view of emergency plumber template',
        width: 390,
        height: 844,
      },
      mobileAfter: {
        src: '/images/writing/tradie-redesign/emergency-plumber-after-mobile.jpg',
        alt: 'Anonymised After mobile view showing dark emergency dispatch bar and sticky call button',
        width: 390,
        height: 844,
      },
    },
    {
      type: 'compare',
      title: '2. North-east electrician (dead email domain removal)',
      tag: 'NXDOMAIN contact defect',
      beforeHref: '/writing/tradie-redesign-snapshots/north-east-electrician-before.html',
      afterHref: '/writing/tradie-redesign-snapshots/north-east-electrician-after.html',
      beforeNote:
        'Promoted a scraped email domain whose DNS lookup failed (NXDOMAIN) as a primary mailto CTA button, bouncing customer enquiries silently.',
      afterNote:
        'Removed the dead address after DNS verification, structured the hero around verified direct phone contact and plain electrical scope sections covering safety checks, lighting, switchboards, solar, and CCTV.',
      desktopBefore: {
        src: '/images/writing/tradie-redesign/north-east-electrician-before-desktop.jpg',
        alt: 'Anonymised Before desktop view of electrical preview with broken Email us button',
        width: 960,
        height: 675,
      },
      desktopAfter: {
        src: '/images/writing/tradie-redesign/north-east-electrician-after-desktop.jpg',
        alt: 'Anonymised After desktop view of electrical preview with working phone CTA and crisp navy-cobalt hierarchy',
        width: 960,
        height: 675,
      },
    },
    {
      type: 'compare',
      title: '3. Coastal roof restoration team (turning text promises into UI)',
      tag: 'Missing quote form added',
      beforeHref: '/writing/tradie-redesign-snapshots/peninsula-roofer-before.html',
      afterHref: '/writing/tradie-redesign-snapshots/peninsula-roofer-after.html',
      beforeNote:
        'Printed "Family run - Online estimates available" as unlinked plain text while providing no form or intake flow on the page.',
      afterNote:
        'Added a keyboard-accessible estimate form collecting Service needed, Suburb, optional phone number, and Brief roof details, building a structured mailto: enquiry draft with validation and a copy-summary fallback via site.js.',
      desktopBefore: {
        src: '/images/writing/tradie-redesign/peninsula-roofer-before-desktop.jpg',
        alt: 'Anonymised Before desktop view stating Online estimates available without a form',
        width: 960,
        height: 675,
      },
      desktopAfter: {
        src: '/images/writing/tradie-redesign/peninsula-roofer-after-desktop.jpg',
        alt: 'Anonymised After desktop view featuring split hero, Request online estimate CTA, and roofing scope cards',
        width: 960,
        height: 675,
      },
      mobileBefore: {
        src: '/images/writing/tradie-redesign/peninsula-roofer-before-mobile.jpg',
        alt: 'Anonymised Before mobile view of coastal roofer template',
        width: 390,
        height: 844,
      },
      mobileAfter: {
        src: '/images/writing/tradie-redesign/peninsula-roofer-after-mobile.jpg',
        alt: 'Anonymised After mobile view with estimate request button and sticky call bar',
        width: 390,
        height: 844,
      },
    },
    {
      type: 'compare',
      title: '4. Inner-north roofer (11-digit tel: link defect fixed)',
      tag: 'Broken href vs visible phone',
      beforeHref: '/writing/tradie-redesign-snapshots/carlton-roofer-before.html',
      afterHref: '/writing/tradie-redesign-snapshots/carlton-roofer-after.html',
      beforeNote:
        'Displayed a valid 10-digit mobile number in the contact strip while linking an 11-digit typo in the underlying tel: href, sending tap-to-call leads nowhere.',
      afterNote:
        'Rebuilt in slate steel blue (#1E4E79) and cool stone (#F4F5F7) with a 4-item roofing scope grid and residential/commercial coverage split, backed by automated E.164 href parity checks.',
      desktopBefore: {
        src: '/images/writing/tradie-redesign/carlton-roofer-before-desktop.jpg',
        alt: 'Anonymised Before desktop view of roofing template carrying broken 11-digit tel anchor',
        width: 960,
        height: 675,
      },
      desktopAfter: {
        src: '/images/writing/tradie-redesign/carlton-roofer-after-desktop.jpg',
        alt: 'Anonymised After desktop view in slate steel blue and cool stone with 4-item roofing scope grid',
        width: 960,
        height: 675,
      },
    },
    {
      type: 'h2',
      text: 'Patterns, not packages',
    },
    {
      type: 'p',
      text: 'When an early AI website looks flat, teams often reach for React, Next.js, Tailwind, and generated stock imagery. For a local trade site designed to turn a five-minute mobile visit into a phone call, a frontend build chain adds dependency risk and zero customer value.',
    },
    {
      type: 'p',
      text: 'Composable UI states, consistent typography, and accessible forms are engineering patterns, not npm packages. Putting 10,000 bytes of shared tokens and primitives in foundation.css (skip links, focus and button states, copy-phone utility styling, form primitives, mobile header safety, sticky call bar, reduced motion, and print styles) alongside 5,499 bytes of progressive enhancement in site.js (copy-phone buttons with live-region announcements and a zero-backend mailto: builder with copy-summary fallback) gave ten distinct layouts shared reliability without looking like ten clones.',
    },
    {
      type: 'p',
      text: 'We held the same bar on imagery. During exploration we generated six hero concepts and excluded all six from v3. Per-lead image generation raises marginal production cost, breaks reproducible low-cost delivery, and misrepresents completed trade work. Trimming four real business logos and letting typography and 60-30-10 colour hierarchy carry the rest solved the visual problem cleanly.',
    },
    {
      type: 'h2',
      text: 'Transparent split between human engineering and AI tooling',
    },
    {
      type: 'ul',
      items: [
        'Human decisions (Ethan Cornwill): scoped the sites to simple single-page lead acquisition, vetoed React and Tailwind packages, excluded generated hero photography in favour of existing client logos, mandated strict factual restraint with zero invented testimonials or licences, and reviewed rendered viewports before shipping.',
        'Agent execution and automated verification: coding agents authored foundation.css, site.js, and the ten layout rebuilds; verify.py checked WCAG token contrast, E.164 phone link parity, zero em dashes, and leakage rules; Chrome CDP verified layout widths at 320px and 390px across all 11 routes; and Lighthouse audited 22 desktop and mobile runs.',
      ],
    },
    {
      type: 'quote',
      text: 'The gain did not come from a bigger framework or a cleverer one-shot prompt. It came from treating AI output as an untrusted draft and running engineering checks against real contact paths.',
    },
    {
      type: 'h2',
      text: 'What this proves, and what remains unproven',
    },
    {
      type: 'p',
      text: 'This comparison proves that disciplined engineering and browser QA can eliminate contact defects, WCAG failures (raising footer text from 2.88:1 to verified 6.53:1+ minimums), fake promises, and template sameness in plain HTML, CSS, and vanilla JavaScript. It does not prove search ranking changes or customer conversion lift yet, because all ten previews remain unofficial noindex, nofollow demonstrations.',
    },
    {
      type: 'p',
      text: 'Those same failure modes turn up inside startups and MVP prototypes built quickly with AI coding assistants. If you want an independent pass on your own repository before shipping, you can run a free scan with SlopCheck (slopcheck.axionventures.com.au), book a A$490 ex GST Second Opinion (/assess), run a A$990 ex GST Axion Assure Launch-Readiness Pass (/assure), or harden a critical workflow in a five-day A$2,490 ex GST AI Prototype Rescue Sprint (/prototype-rescue).',
    },
  ],
};

export default post;
