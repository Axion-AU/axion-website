export type Policy = {
  slug: string;
  number: string;
  title: string;
  summary: string;
  commitments: string[];
  aims?: string;
};

export const policies: Policy[] = [
  {
    slug: 'ethics',
    number: '01',
    title: 'Business ethics and social responsibility',
    summary: 'How we earn, compensate and reinvest.',
    commitments: [
      'We decline work and business models that depend on deception, exploitation or keeping people dependent on a problem we claim to solve.',
      'We agree compensation and responsibilities clearly with the people who do paid work for us. We consider how pricing and operating decisions affect customers, workers and the communities in which we operate.',
    ],
    aims: 'We want better customer and worker outcomes to support stronger businesses. We aim to use the returns to sustain livelihoods, invest in better products and take on work that benefits more people.',
  },
  {
    slug: 'ai',
    number: '02',
    title: 'AI and automation',
    summary: 'Disclosure, human accountability and digital representatives.',
    commitments: [
      'We disclose material AI involvement where it affects how someone should interpret or rely on our work. We verify AI-assisted work in proportion to its consequences and assign human responsibility for the decisions and outcomes we control.',
      'Automated systems may operate and communicate on Axion’s behalf. A named digital representative must be identifiable as such. We do not impersonate people, invent credentials or present a digital representative as human.',
      'We agree how confidential material may be handled before using it with an external AI provider. We respect the decisions and approvals that belong to clients and users.',
    ],
  },
  {
    slug: 'privacy',
    number: '03',
    title: 'Privacy and your data',
    summary: 'What the website collects and how to make a privacy request.',
    commitments: [
      'The contact form asks for your name, email address, enquiry topic and message so we can respond. Cloudflare provides website infrastructure and the form uses Resend to deliver enquiries to our email inbox. Hosting and email providers may process technical and delivery information as part of those services.',
      'If you subscribe to our mailing list, we store your email address and topic choices with Resend so we can send the research, benchmarks and product notes you asked for. We only add you after you confirm by email, every message carries a one-click unsubscribe, and we do not sell or share subscriber addresses.',
      'If you submit a careers expression of interest, we collect your name, email, location, timezone, areas of expertise, preferred engagement type, optional public profile link and short introduction only when you confirm retention consent. Submissions are delivered through Cloudflare infrastructure and Resend to our Melbourne inbox, never shared with third-party recruiters, and deleted upon request.',
      'Client work and future ventures may use other service providers, including external AI providers. We disclose relevant processors and uses in the engagement or product information. We do not sell personal information.',
      'This website uses self-hosted Umami analytics and Google Analytics through Google Tag Manager (GTM-5N4VZ5L7). Google may process device and usage information and set cookies. SlopCheck may display advertising, and advertising providers may set cookies or use identifiers. You can disable analytics by adding ?analytics=off to an Axion URL, or by enabling Do Not Track or Global Privacy Control.',
      'We limit retention to what we need for the work, to handle follow-up or disputes, to honour opt-outs or to meet legal obligations. Contact us to request access, correction, a copy or deletion. We will explain what we can provide, any information we need to verify your identity and any reason we need to keep particular records.',
    ],
    aims: 'We favour local processing and storage where it gives people more control and fits the product. We aim to make privacy settings and exports easy to find and understand.',
  },
  {
    slug: 'commercial',
    number: '04',
    title: 'Commercial conduct',
    summary: 'Clear pricing, scope and exit terms.',
    commitments: [
      'We disclose prices, applicable charges, renewal terms and cancellation conditions before purchase or agreement. We agree the scope and price for client work in writing, and agree changes before charging for them.',
      'We avoid hidden charges and cancellation processes designed to deter people from leaving. For subscriptions, we explain the ongoing service customers pay for. For project work, we agree access, ownership, handover and any third-party licensing terms up front.',
      'We consider smaller scopes or different commercial arrangements when they fit the work and both parties can meet the terms.',
    ],
  },
  {
    slug: 'open-source',
    number: '05',
    title: 'Open-source software',
    summary: 'Reuse, licensing and contributions.',
    commitments: [
      'We look for maintained free and open-source software before building an equivalent or introducing a proprietary dependency. We comply with licence and attribution requirements, including when we charge for software or services.',
      'Where a dependency changes what a client can do with a deliverable, we disclose the relevant licence terms before adopting it. We choose licences for our own products according to the product and its obligations.',
    ],
    aims: 'Where practical we contribute reusable fixes and improvements upstream. We favour dependencies and formats people can replace or maintain independently.',
  },
  {
    slug: 'product-design',
    number: '06',
    title: 'Product design and user rights',
    summary: 'Accessibility, portability and control.',
    commitments: [
      'We use clear language for consequential choices. We avoid manipulative defaults, obstructive cancellation and artificial dependency.',
      'We consider accessibility and privacy when designing and testing a product. Before launch we explain how users can access or export their data and what limitations apply.',
    ],
    aims: 'We favour interoperable formats, useful exports, understandable interfaces and defaults that limit unnecessary data sharing.',
  },
  {
    slug: 'security',
    number: '07',
    title: 'Security, reliability and responsibility',
    summary: 'Assurance that matches the risk.',
    commitments: [
      'We assess foreseeable harm, the sensitivity of the information involved and our ability to operate or support what we deliver. We match access controls, testing and verification to that assessment.',
      'We agree responsibilities for sensitive information, maintenance and escalation before work starts. We decline work when the risk exceeds our capacity or where necessary insurance, professional support or other safeguards cannot be arranged.',
      'We communicate material limitations in our work. We handle suspected incidents in line with applicable obligations and the responsibilities agreed for the service.',
    ],
  },
  {
    slug: 'outreach',
    number: '08',
    title: 'Responsible communications',
    summary: 'Relevant outreach, honest identification and opt-outs.',
    commitments: [
      'We send commercial messages only when we have a lawful basis and the message is relevant to the recipient. We identify Axion, explain why we’re writing and provide a working way to opt out.',
      'We do not use fabricated claims, credentials or relationships. We respect opt-outs and retain the minimum information needed to honour them.',
      'Opt-in newsletters and product updates are covered by the same rules on identification, consent and unsubscribing. To raise a concern or stop outreach, reply to the message or contact us directly.',
    ],
  },
  {
    slug: 'venture-development',
    number: '09',
    title: 'Venture development',
    summary: 'How we decide what to build, test or pause.',
    commitments: [
      'We describe venture status accurately and qualify proposed or untested outcomes. We consider the people affected, the shortcomings of existing solutions and evidence that people want an alternative.',
      'Before committing to a launch or expansion, we assess costs, the capital and operations required, who benefits as the business grows and what harm could result. We use that evidence to proceed, revise the model or pause.',
    ],
    aims: 'We seek businesses where revenue grows because customers, workers and communities get better outcomes.',
  },
];
