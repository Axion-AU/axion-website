// Frozen migration source (2026-12-15). Public policy pages now render
// from the EmDash `policies` collection after cutover. Do not edit this
// file to change live policy wording after cutover. It remains in git
// until production migration is verified, then it is removed with its
// imports in a deliberate cleanup change. See scripts/emdash-generate-policies-seed.mjs.
export type PolicyFaq = {
  question: string;
  answer: string;
};

export type Policy = {
  slug: string;
  number: string;
  title: string;
  summary: string;
  seoDescription: string;
  commitments: string[];
  aims?: string;
  faq: PolicyFaq[];
};

export const policies: Policy[] = [
  {
    slug: 'ethics',
    number: '01',
    title: 'Business ethics and social responsibility',
    summary: 'The work we decline, how we agree pay and what we aim to invest in.',
    seoDescription:
      'Axion Ventures ethical standards covering honest client engagements, clear worker compensation, and community impact.',
    commitments: [
      'We decline work and business models that depend on deception, exploitation or keeping people dependent on a problem we claim to solve.',
      'We agree compensation and responsibilities clearly with the people who do paid work for us. We consider how pricing and operating decisions affect customers, workers and the communities in which we operate.',
    ],
    aims: 'We aim to use returns to sustain livelihoods, invest in better products and take on work that benefits more people.',
    faq: [
      {
        question: 'When does Axion decline a client or product engagement on ethical grounds?',
        answer:
          'We refuse projects built around deceptive dark patterns, misleading claims, or artificial lock-in that keeps a buyer dependent on ongoing fees to fix avoidable problems.',
      },
      {
        question: 'How can I raise an ethics concern?',
        answer:
          'Email hello@axionventures.com.au or use the policy enquiry option on our contact form. Include the relevant work or communication and what concerns you so we can respond.',
      },
    ],
  },
  {
    slug: 'ai',
    number: '02',
    title: 'AI and automation',
    summary: 'How we disclose AI use, review work and handle confidential information.',
    seoDescription:
      'Axion Ventures rules on disclosing material AI involvement, proportioning human review, and handling client data.',
    commitments: [
      'We disclose material AI involvement where it affects how someone should interpret or rely on our work. We verify AI-assisted work in proportion to its consequences and assign human responsibility for the decisions and outcomes we control.',
      'Automated systems may operate and communicate on Axion’s behalf. We identify named automated representatives as automated. We do not impersonate people, invent credentials or present a digital representative as human.',
      'We agree how confidential material may be handled before using it with an external AI provider. We respect the decisions and approvals that belong to clients and users.',
    ],
    faq: [
      {
        question: 'How is AI involvement reviewed before client deliverables ship?',
        answer:
          'Human review and verification depend on the consequences of the work. For example, we can review whether an architecture finding is supported by the system evidence and use automated tests where they are appropriate for code.',
      },
      {
        question: 'What happens before client files or code are sent to external AI providers?',
        answer:
          'Tell us which files must stay on your systems and which providers you approve before sharing access. For SlopCheck, a free local ZIP scan runs in your browser. Ordering a paid full-tree report uploads the snapshot you select.',
      },
    ],
  },
  {
    slug: 'privacy',
    number: '03',
    title: 'Privacy and your data',
    summary: 'What the website collects and how to make a privacy request.',
    seoDescription:
      'How Axion Ventures handles contact enquiries, newsletter subscriptions, website analytics and cookies, and data deletion requests.',
    commitments: [
      'The contact form asks for your name, email address, enquiry topic and message so we can respond. Cloudflare provides website infrastructure and the form uses Resend to deliver enquiries to our email inbox. Hosting and email providers may process technical and delivery information as part of those services.',
      'If you subscribe to our mailing list, we store your email address and topic choices with Resend so we can send the research, benchmarks and product notes you asked for. We only add you after you confirm by email, and every message carries a one-click unsubscribe. Resend processes subscriber addresses to deliver the newsletter. We do not sell subscriber addresses.',
      'If you submit a careers expression of interest, we collect your name, email, location, timezone, areas of expertise, preferred engagement type, optional public profile link and short introduction only when you confirm retention consent. Submissions are delivered through Cloudflare infrastructure and Resend to our Melbourne inbox, never shared with third-party recruiters, and deleted upon request.',
      'Client work and future ventures may use other service providers, including external AI providers. We disclose relevant processors and uses in the engagement or product information. We do not sell personal information.',
      'This website uses self-hosted Umami analytics and Google Analytics through Google Tag Manager. Google may process device and usage information and set cookies. SlopCheck may display advertising, and advertising providers may set cookies or use identifiers. On axionventures.com.au, you can disable these analytics scripts by adding ?analytics=off to a page URL, or by enabling Do Not Track or Global Privacy Control.',
      'We limit retention to what we need for the work, to handle follow-up or disputes, to honour opt-outs or to meet legal obligations. Contact us to request access, correction, a copy or deletion. We will explain what we can provide, any information we need to verify your identity and any reason we need to keep particular records.',
    ],
    aims: 'We favour local processing and storage where it gives people more control and fits the product. We aim to make privacy settings and exports easy to find and understand.',
    faq: [
      {
        question: 'How can I disable website analytics tracking on axionventures.com.au?',
        answer:
          'On axionventures.com.au and www.axionventures.com.au, Do Not Track and Global Privacy Control prevent the Umami and Google Tag Manager scripts loading. You can also add ?analytics=off to a page URL. If browser storage is available, the opt-out remains on that domain until you clear site storage or visit with ?analytics=on. These controls do not describe SlopCheck advertising settings; use your browser or ad provider controls directly for SlopCheck ads.',
      },
      {
        question: 'Does Axion store or read files tested inside local browser tools?',
        answer:
          'The free SlopCheck local ZIP scan processes the archive in your browser without sending source files to Axion. Paid full-tree orders upload the nominated snapshot temporarily to generate and email the report, then purge working copies after delivery.',
      },
      {
        question: 'How do I request access, correction, or deletion of personal information?',
        answer:
          'Email hello@axionventures.com.au or submit a request via the contact form under Policy & legal enquiries. We confirm any identity checks required and explain which records can be exported or erased versus retained for legal opt-out or accounting obligations.',
      },
    ],
  },
  {
    slug: 'commercial',
    number: '04',
    title: 'Commercial conduct',
    summary: 'Clear pricing, scope and exit terms.',
    seoDescription:
      'Axion Ventures commercial standards covering upfront Australian pricing, written scope agreements, ownership, and clean exit terms.',
    commitments: [
      'We disclose prices, applicable charges, renewal terms and cancellation conditions before purchase or agreement. We agree the scope and price for client work in writing, and agree changes before charging for them.',
      'We avoid hidden charges and cancellation processes designed to deter people from leaving. For subscriptions, we explain the ongoing service customers pay for. For project work, we agree access, ownership, handover and any third-party licensing terms up front.',
      'We consider smaller scopes or different commercial arrangements when they fit the work and both parties can meet the terms.',
    ],
    faq: [
      {
        question: 'How are assessment and engineering fees priced?',
        answer:
          'Published prices use Australian dollars (A$). Fixed-fee assessments, engineering retainers and tool support are quoted excluding GST unless marked otherwise. SlopCheck’s full-tree report is a one-off A$79 including GST.',
      },
      {
        question: 'What happens to source code and hosting accounts if an engagement ends?',
        answer:
          'By default, custom repositories, infrastructure and domain accounts created for your project remain registered in your organisation’s name, and Axion-managed access is removed on handover. Any shared or third-party licence terms and specific handover items are confirmed in the written scope.',
      },
    ],
  },
  {
    slug: 'open-source',
    number: '05',
    title: 'Open-source software',
    summary: 'Reuse, licensing and contributions.',
    seoDescription:
      'Axion Ventures open-source policy covering dependency selection, licence and attribution requirements, client disclosures, and upstream fixes.',
    commitments: [
      'We look for maintained free and open-source software before building an equivalent or introducing a proprietary dependency. We comply with licence and attribution requirements, including when we charge for software or services.',
      'Where a dependency changes what a client can do with a deliverable, we disclose the relevant licence terms before adopting it. We choose licences for our own products according to the product and its obligations.',
    ],
    aims: 'Where practical we contribute reusable fixes and improvements upstream. We favour dependencies and formats people can replace or maintain independently.',
    faq: [
      {
        question: 'How does Axion handle copyleft or restrictive licences on client builds?',
        answer:
          'We disclose any software dependency whose licence imposes distribution, source-sharing, or commercial restrictions before writing it into a deliverable so you can approve or swap alternatives early.',
      },
      {
        question: 'Which Axion assurance tools are available under open-source licences?',
        answer:
          'Bundlebound and QuarantineCheck publish MIT-licensed core repositories on GitHub, alongside paid setup or support options for teams that want pipeline integration help.',
      },
    ],
  },
  {
    slug: 'product-design',
    number: '06',
    title: 'Product design and user rights',
    summary: 'How we approach accessibility, cancellation and access to your data.',
    seoDescription:
      'How Axion Ventures considers accessibility and privacy, avoids obstructive cancellation, and explains data access and export limits.',
    commitments: [
      'We use clear language for consequential choices. We avoid manipulative defaults, obstructive cancellation and artificial dependency.',
      'We consider accessibility and privacy when designing and testing a product. Before launch we explain how users can access or export their data and what limitations apply.',
    ],
    aims: 'We favour interoperable formats, useful exports, understandable interfaces and defaults that limit unnecessary data sharing.',
    faq: [
      {
        question: 'Can I take my data with me if I leave?',
        answer:
          'Export options vary by product. If you need to move to another service, ask us which records you can download and which file formats it accepts before you sign up.',
      },
      {
        question: 'How can I cancel a subscription?',
        answer:
          'Cancellation steps and conditions depend on the product. Check its purchase or subscription terms, or contact hello@axionventures.com.au if you need help finding them.',
      },
    ],
  },
  {
    slug: 'security',
    number: '07',
    title: 'Security, reliability and responsibility',
    summary: 'Security controls, testing, incident responsibilities and their limits.',
    seoDescription:
      'Axion Ventures engineering approach to proportionate security controls, risk assessment, incident handling, and honest limitations.',
    commitments: [
      'We assess foreseeable harm, the sensitivity of the information involved and our ability to operate or support what we deliver. We match access controls, testing and verification to that assessment.',
      'We agree responsibilities for sensitive information, maintenance and escalation before work starts. We decline work when the risk sits outside our engineering or insurance scope, or where required safeguards cannot be arranged.',
      'We communicate material limitations in our work. We handle suspected incidents in line with applicable obligations and the responsibilities agreed for the service.',
    ],
    faq: [
      {
        question: 'What happens if an engagement involves regulatory or domain risk beyond Axion’s remit?',
        answer:
          'We decline work when the risk falls outside our engineering or insurance scope or necessary safeguards cannot be arranged. Where a separate technical review is suitable, it can document code and system boundaries; legal compliance sign-off sits with your qualified legal counsel or specialist auditor.',
      },
      {
        question: 'How are maintenance and incident responsibilities agreed?',
        answer:
          'Before work starts, identify who can grant access, who applies updates and who to contact if something goes wrong. Check the agreement for any testing and recovery work included in your service.',
      },
    ],
  },
  {
    slug: 'outreach',
    number: '08',
    title: 'Responsible communications',
    summary: 'Relevant outreach, honest identification and opt-outs.',
    seoDescription:
      'See how Axion Ventures handles outreach, how to opt out of emails and where to raise a concern.',
    commitments: [
      'We send commercial messages only when we have a lawful basis and the message is relevant to the recipient. We identify Axion, explain why we’re writing and provide a working way to opt out.',
      'We do not use fabricated claims, credentials or relationships. We respect opt-outs and retain the minimum information needed to honour them.',
      'Opt-in newsletters and product updates are covered by the same rules on identification, consent and unsubscribing. To raise a concern or stop outreach, reply to the message or contact us directly.',
    ],
    faq: [
      {
        question: 'How does Axion handle unsubscribes across direct outreach and mailing lists?',
        answer:
          'To stop direct outreach, reply and ask to opt out or contact us directly. For newsletters, use the unsubscribe link in a newsletter email. We retain the minimum information needed to honour opt-outs.',
      },
      {
        question: 'Why does this policy explicitly prohibit fabricated social proof?',
        answer:
          'Technical services rely on verifiable work. Axion does not invent company logos, anonymous testimonials, or inflated project outcomes in outreach or public pages.',
      },
    ],
  },
  {
    slug: 'venture-development',
    number: '09',
    title: 'Venture development',
    summary: 'How we decide what to build, test or pause.',
    seoDescription:
      'How Axion Ventures evaluates demand, capital needs, aligned incentives, and when to pause or retire studio software products.',
    commitments: [
      'We describe venture status accurately and qualify proposed or untested outcomes. We consider the people affected, the shortcomings of existing solutions and evidence that people want an alternative.',
      'Before committing to a launch or expansion, we assess costs, the capital and operations required, who benefits as the business grows and what harm could result. We use that evidence to proceed, revise the model or pause.',
    ],
    aims: 'We seek businesses where revenue grows because customers, workers and communities get better outcomes.',
    faq: [
      {
        question: 'Why are paused or archived ventures like MunchRun and PoliCRM still documented publicly?',
        answer:
          'We keep paused and retired records visible so customers and partners can see what was built, what shipped, and what is no longer active. MunchRun is paused and offers no delivery service, documented on its MunchRun venture page, and PoliCRM is retired, documented in our work archive.',
      },
      {
        question: 'What determines whether a venture moves from exploration to active commercial launch?',
        answer:
          'We assess evidence of customer demand, whether revenue can cover the cost of serving customers, applicable regulatory requirements and who will maintain the software. We use that evidence to proceed, revise the model or pause.',
      },
    ],
  },
];
