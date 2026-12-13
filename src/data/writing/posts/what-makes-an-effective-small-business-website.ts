import type { Post } from '../types';

const post: Post = {
  slug: 'what-makes-an-effective-small-business-website',
  title: 'What makes an effective small-business website',
  description:
    'How bespoke visual identity, verified contact details, accessible contrast, and fast static architecture turn a single-page site into a reliable enquiry channel for local businesses.',
  date: '2026-12-13',
  category: 'Guides',
  readingMinutes: 6,
  targetQuery: 'what makes an effective small business website Australia',
  ogImage: '/images/writing/tradie-redesign/emergency-plumber-after-desktop.jpg',
  faq: {
    heading: 'Questions about small-business website design and build',
    headingId: 'small-business-website-faq-heading',
    intro:
      'What local customers look for on a single-page site, why static HTML remains reliable, and what the ten-demonstration test suite measured.',
    items: [
      {
        question: 'Can a single-page website work as well as a multi-page site for a local trade business?',
        answer:
          'Yes. When a homeowner needs a plumber, electrician, or roofer, they mainly check four things: what work the business handles, which suburbs it covers, whether the operator appears genuine, and how to call or request a quote. Putting those answers clearly on one accessible page removes navigation friction without sacrificing mobile speed or search readability.',
      },
      {
        question: 'Why avoid synthetic photography on local trade websites?',
        answer:
          'AI-generated photos of clean roofs, decks, or switchboards risk representing workmanship the tradesperson did not perform. Where an existing public logo is available from business listings, harmonising typography, palette hierarchy, and layout around that real mark establishes genuine brand recognition until the business supplies its own project photography.',
      },
      {
        question: 'Which contact details fail most often on small-business landing pages?',
        answer:
          'Mismatched click-to-call href attributes against visible phone numbers, inconsistent national versus +61 link formatting, expired or unverified email addresses, and quote promises in static copy that lack an interactive enquiry path.',
      },
      {
        question: 'Why use static HTML and CSS instead of React or Next.js for local business sites?',
        answer:
          'A straightforward brochure and enquiry page rarely needs client-side application state or complex package toolchains. Plain semantic HTML paired with shared CSS tokens and minimal progressive-enhancement JavaScript keeps bundle weight tiny, eliminates framework upgrades, and supports strong Core Web Vitals on constrained mobile networks.',
      },
      {
        question: 'What did Axion test across the ten demonstrations, and what remains outside scope?',
        answer:
          'Automated checks and headless browser runs verified token contrast ratios (6.53:1 to 8.67:1 minimums), click-to-call E.164 link parity, zero horizontal overflow down to 320px width, and 22 desktop and mobile Lighthouse runs across the ten demonstrations and index page. Live search rankings, organic traffic, and customer conversion rates were not tested, because all ten pages remain unofficial noindex, nofollow demonstrations.',
      },
    ],
  },
  blocks: [
    {
      type: 'p',
      text: 'A local service website does not need complex interactive features or corporate scale to win trust. When a homeowner or property manager needs a plumber, electrician, or roofer, they want clear answers in seconds: whether you cover their suburb, whether you handle the specific job, how to verify you are real, and how to make contact without friction.',
    },
    {
      type: 'p',
      text: 'Across ten single-page web demonstrations prepared for prospective local trade businesses in Melbourne, we set out to test what separates a generic baseline template from a commercially credible small-business website. Our focus stayed deliberately constrained: clear customer journeys, trade-specific visual identity, verified factual details, full accessibility, and lightweight static engineering.',
    },
    {
      type: 'h2',
      text: 'Bespoke identity without synthetic photography',
    },
    {
      type: 'p',
      text: 'Many budget websites rely on one rigid layout swapped across businesses with only an accent colour changed. An after-hours emergency plumber ends up sharing the exact same visual tone as a daytime landscaping business, eroding relevance before a visitor reads a sentence.',
    },
    {
      type: 'p',
      text: 'Each business deserves composition tailored to how its customers actually make decisions. Urgent 24/7 dispatch benefits from high-contrast palettes and immediate call framing, while roofing restoration or garden construction calls for calmer editorial spacing, scannable scope blocks, and heritage or earth-toned neutrals.',
    },
    {
      type: 'p',
      text: 'We achieved distinct visual identities across all ten demonstrations without relying on synthetic AI stock photography, which risks implying completed trade work the operator never performed. Instead, we paired structured typography, disciplined 60-30-10 colour balance, lightweight vector icons, and existing public logos for the four businesses that had uploaded marks available, keeping every layout authentic until a business supplies its own project photos.',
    },
    {
      type: 'h2',
      text: 'Verified details and frictionless contact journeys',
    },
    {
      type: 'p',
      text: 'Nothing undermines small-business credibility faster than a broken phone link, an unverified email address, or a page promising online quotes that offers nowhere to type one. Before shipping any layout, contact details must be checked against what works end to end:',
    },
    {
      type: 'ul',
      items: [
        'Exact click-to-call parity: every tel: link matches the displayed number digit for digit in international E.164 format (+61), paired on desktop with a progressive-enhancement copy-number button for visitors dialling from a handset.',
        'Only working channels published: unverified or unreachable email domains are excluded rather than left as dead buttons, directing visitors to confirmed phone or social channels instead.',
        'Actionable enquiry options: where a business offers online estimates, the page provides an accessible form capturing the service needed, suburb, and job notes cleanly into a ready-to-send email draft without needing backend server infrastructure.',
        'Factual restraint: every page relies solely on verified public business details such as trading name, area served, listed scope, and verified contact channels, with zero fabricated testimonials, star ratings, or claims.',
      ],
    },
    {
      type: 'h2',
      text: 'Four anonymised visual comparisons',
    },
    {
      type: 'p',
      text: 'The four examples below illustrate how customer-journey design and accessibility improvements change real trade categories. All identifying names, phone numbers, email addresses, street details, and logos have been replaced with anonymised placeholder information, and every demonstration snapshot carries noindex, nofollow directives.',
    },
    {
      type: 'compare',
      title: '1. Emergency plumbing: designing for urgent mobile triage',
      focus: 'Urgent dispatch journey',
      summary:
        'Moving from a uniform light template to a deep navy emergency bar (#0B1320) with high-visibility amber call actions puts immediate triage and E.164 click-to-call access first for stressed mobile visitors.',
      beforeHref: '/writing/tradie-redesign-snapshots/emergency-plumber-before.html',
      afterHref: '/writing/tradie-redesign-snapshots/emergency-plumber-after.html',
      desktopBefore: {
        src: '/images/writing/tradie-redesign/emergency-plumber-before-desktop.jpg',
        alt: 'Anonymised generic baseline desktop layout for an emergency plumber',
        width: 960,
        height: 675,
      },
      desktopAfter: {
        src: '/images/writing/tradie-redesign/emergency-plumber-after-desktop.jpg',
        alt: 'Anonymised trade-specific emergency plumber desktop layout with deep navy header and amber call button',
        width: 960,
        height: 675,
      },
      mobileBefore: {
        src: '/images/writing/tradie-redesign/emergency-plumber-before-mobile.jpg',
        alt: 'Anonymised generic baseline mobile layout for an emergency plumber',
        width: 390,
        height: 844,
      },
      mobileAfter: {
        src: '/images/writing/tradie-redesign/emergency-plumber-after-mobile.jpg',
        alt: 'Anonymised trade-specific emergency plumber mobile layout with sticky call bar',
        width: 390,
        height: 844,
      },
    },
    {
      type: 'compare',
      title: '2. Local electrical: verified channels and clear scope scanning',
      focus: 'Verified contact paths & scannability',
      summary:
        'Removing an unreachable email button left visitors only with confirmed phone contact, framed alongside a structured electrical services directory covering safety checks, lighting, switchboards, solar, and CCTV.',
      beforeHref: '/writing/tradie-redesign-snapshots/north-east-electrician-before.html',
      afterHref: '/writing/tradie-redesign-snapshots/north-east-electrician-after.html',
      desktopBefore: {
        src: '/images/writing/tradie-redesign/north-east-electrician-before-desktop.jpg',
        alt: 'Anonymised generic baseline desktop layout for a local electrician',
        width: 960,
        height: 675,
      },
      desktopAfter: {
        src: '/images/writing/tradie-redesign/north-east-electrician-after-desktop.jpg',
        alt: 'Anonymised trade-specific electrician desktop layout with direct phone focus and structured scope blocks',
        width: 960,
        height: 675,
      },
    },
    {
      type: 'compare',
      title: '3. Coastal roof restoration: backing promises with working intake',
      focus: 'Zero-backend estimate workflow',
      summary:
        'Instead of mentioning online estimates in static text, the tailored design includes an accessible form collecting service type, suburb, optional phone number, and brief roof notes cleanly via a client-side email builder.',
      beforeHref: '/writing/tradie-redesign-snapshots/peninsula-roofer-before.html',
      afterHref: '/writing/tradie-redesign-snapshots/peninsula-roofer-after.html',
      desktopBefore: {
        src: '/images/writing/tradie-redesign/peninsula-roofer-before-desktop.jpg',
        alt: 'Anonymised generic baseline desktop layout for a roof restoration business',
        width: 960,
        height: 675,
      },
      desktopAfter: {
        src: '/images/writing/tradie-redesign/peninsula-roofer-after-desktop.jpg',
        alt: 'Anonymised trade-specific roofing desktop layout featuring an online estimate call to action',
        width: 960,
        height: 675,
      },
      mobileBefore: {
        src: '/images/writing/tradie-redesign/peninsula-roofer-before-mobile.jpg',
        alt: 'Anonymised generic baseline mobile view for a roof restoration business',
        width: 390,
        height: 844,
      },
      mobileAfter: {
        src: '/images/writing/tradie-redesign/peninsula-roofer-after-mobile.jpg',
        alt: 'Anonymised trade-specific roofing mobile view with sticky call bar and estimate link',
        width: 390,
        height: 844,
      },
    },
    {
      type: 'compare',
      title: '4. Inner-north roofing: link accuracy and clear commercial scope',
      focus: 'Click-to-call accuracy & residential/commercial split',
      summary:
        'Resolving an underlying click-to-call digit mismatch alongside a slate steel blue (#1E4E79) and cool stone (#F4F5F7) identity clarifies residential and commercial roofing capability in one glance.',
      beforeHref: '/writing/tradie-redesign-snapshots/carlton-roofer-before.html',
      afterHref: '/writing/tradie-redesign-snapshots/carlton-roofer-after.html',
      desktopBefore: {
        src: '/images/writing/tradie-redesign/carlton-roofer-before-desktop.jpg',
        alt: 'Anonymised generic baseline desktop view for an inner-north roofer',
        width: 960,
        height: 675,
      },
      desktopAfter: {
        src: '/images/writing/tradie-redesign/carlton-roofer-after-desktop.jpg',
        alt: 'Anonymised trade-specific inner-north roofing desktop view in slate blue and cool stone',
        width: 960,
        height: 675,
      },
    },
    {
      type: 'h2',
      text: 'Accessibility, performance, and maintainable simplicity',
    },
    {
      type: 'p',
      text: 'Small-business websites rarely benefit from heavy JavaScript frameworks, complex build chains, or fragile CMS plugins. We applied modern component discipline, consistent spacing, visible focus states, and accessible form patterns directly in semantic HTML, a small shared stylesheet, and minimal progressive-enhancement JavaScript that degrades cleanly when scripts are disabled.',
    },
    {
      type: 'table',
      headers: ['Dimension', 'Generic baseline', 'Refined architecture'],
      rows: [
        [
          'Visual identity and imagery',
          'Single template shared across all trades; no existing business logos integrated',
          'Ten trade-specific palettes and compositions; four existing public business logos integrated without synthetic stock imagery',
        ],
        [
          'Contact and quote journeys',
          'Mixed tel: formats, an unreachable email link, and unbacked online estimate text',
          'Standardised +61 E.164 tel: links matching visible numbers, verified contact paths, and working email-draft estimate forms',
        ],
        [
          'Accessibility and semantics',
          '2.88:1 footer contrast (#8a929e on #f7f5f0); missing skip links, top-level landmarks, and JSON-LD',
          '6.53:1 to 8.67:1 minimum checked contrast tokens; top-level landmarks, skip links, favicons, and LocalBusiness schema on 10 of 10 pages',
        ],
        [
          'Mobile layout discipline',
          'Unverified at narrow phone widths',
          'Zero horizontal overflow verified via headless Chrome CDP at 320px and 390px across all 10 demonstrations and the index page',
        ],
        [
          'Performance and dependencies',
          'Zero runtime frameworks, unchecked on Lighthouse',
          'Zero runtime frameworks; Lighthouse Accessibility 100 and SEO 100 across all 22 runs, Best Practices 96 to 100, and Performance 94 to 100 on 21 of 22 runs (one cold mobile font load scored 71)',
        ],
      ],
    },
    {
      type: 'h2',
      text: 'Continuous improvement and scope limits',
    },
    {
      type: 'p',
      text: 'Treating accessible tokens, clean semantic markup, and contact-link checks as shared building blocks across our small-business web portfolio lets every new site start from proven fundamentals without forcing businesses into lookalike pages. Updating one contrast token, mobile sticky bar rule, or keyboard validation pattern strengthens future builds consistently.',
    },
    {
      type: 'p',
      text: 'This comparison measures technical, accessibility, and structural outcomes in controlled local audits: contrast ratios, DOM landmark hygiene, contact link parity, responsive viewport width down to 320px, and Lighthouse scores across 22 desktop and mobile runs. It does not measure live Google Search rankings, organic traffic, or real customer conversion rates, as all ten demonstration sites remain unofficial noindex, nofollow previews.',
    },
    {
      type: 'p',
      text: 'If you are planning a practical website build or want an independent check before launching an existing site, see our engineering services (/services), pre-launch Axion Assure review (/assure), or fixed-fee assessments (/assess).',
    },
  ],
};

export default post;
