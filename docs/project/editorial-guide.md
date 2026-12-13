# Editorial guide — voice, hierarchy and claims

This guide governs every page. It is deliberately short enough to apply during review.

## What Axion is

Axion is an independent software engineering studio and venture builder in Melbourne. It does two things:

1. **Client engineering.** Discovery, product engineering, modernisation and repair, and AI or automation work.
2. **Ventures.** A small number of products built and owned by Axion, including Nexus.

The first is the commercial business. The second is how Axion tests a different commercial model. Client work should never be obscured by the ventures or the philosophy.

## The reader

Write for an operations director, founder or senior manager who has a system that is failing, unfinished or expensive to change. They may not know what Astro, MongoDB or Cloudflare Workers are. They do know what a deadline, a budget, an audit and a maintenance problem are.

Technical readers will read the case studies. They should find precise detail there. They should not have to wade through it to understand the services.

## Voice

Write in Australian English, in plain sentences, as a studio that does the work.

- Use "we" for Axion. Use "I" only in the founder section and in direct contact copy.
- Prefer the concrete noun and the active verb: "we mapped the existing system", "the ballot is tied to one version", "the client owns the code".
- Vary sentence length. Most sentences should be between 10 and 30 words. Short sentences are allowed when they carry a fact, not when they are trying to sound decisive.
- Keep paragraphs to two or four sentences. One idea per paragraph.
- Explain a technical term the first time it appears. "D1, Cloudflare's SQLite database" is better than "D1".
- Use "client" for paying or commissioning organisations, "organisation" for the reader's employer or for an organisation Axion has done work for where no paid engagement is claimed, "system" for software, "project" for a bounded piece of work.
- Use "discovery" only for the fixed-scope engagement defined on the services page.
- Use "modernise" for improving an existing system. Use "repair" or "rescue" for a system in trouble. Do not use "transform".

## What to avoid

These are diagnostic, not a banned-word list. If a sentence resembles one of these shapes, rewrite it from the underlying fact.

- **Slogans and aphorisms.** "Evidence beats confidence." "Boring technology is a feature." "A discovery is the cheap part." If a line sounds quotable, it is probably replacing an explanation.
- **Two-part reveals.** "Commercially ambitious. Not extractive." "A venture page is not a launch announcement." State the point once, with the reason.
- **Closing summaries.** A section should end on its last fact, not on a sentence that comments on the section.
- **Performed informality.** "No pitch deck." "No qualification maze." "Four fields." Say what happens. One real absence is enough, near the action.
- **Invented drama.** No 2am shifts, no losing campaigns, no "I kept hiring people and waiting". Use the background the founder actually has.
- **Unnamed competitors.** Do not argue with "agencies" or "the industry" in general. Describe Axion's choices.
- **Abstract category language.** "Auditable acts", "editorial intelligence", "digital transformation", "solutions", "AI-native", "venture studio" as a mood. Name the thing.
- **Ethics as a badge.** Do not call the model ethical. Describe the mechanism and say what is proven and what is not.
- **Em dashes as connectors.** Use a full stop, comma or colon. Ranges may use an en dash.
- **Triads for rhythm.** A list of three is fine when there are three things. Do not force the shape.
- **Relationship and payment detail in portfolio copy.** Describe Fusion work by the problem, the software, the engineering and the outcome. Do not add "related party", "not an independent commercial reference", or how the work was funded unless the law requires it or the detail is material to a specific claim. Do not invent a commercial arrangement or endorsement. This is settled as D11; do not re-escalate it.
- **Internal implementation detail in public copy.** Do not cite the repository, documentation, version control, internal pipeline labels, or verification scripts as public sources. State the reproducible measurement and scope limit directly.
- **Internal retrospectives as public content (D15).** Do not publish early internal QA failures as marketing narratives, do not conflate uncommissioned demonstrations or prospects with paying clients, do not imply unmeasured customer or enquiry losses, and do not construct an artificial divide between AI tooling and software engineering.
- **Caveats that do not inform a decision.** Keep a limit where it qualifies a specific claim about a system. Cut hedges that only protect the writer.
- **Founder-centric framing.** Axion is the speaker. Use "we", "us" and "our" on Axion's behalf, including replies and confirmations. Name Ethan only where his individual identity, professional experience or founder role is the subject, as on About. Do not promise that a named person will handle an enquiry unless that is guaranteed, and do not invent personnel or credentials. This is settled as D12.

## Messaging hierarchy

Every page should know its job in this order:

1. **What Axion does.** Software engineering and venture building, in Melbourne, for organisations with difficult or existing systems.
2. **What that looks like in practice.** Four service lines, each with a clear output and a clear starting point.
3. **Evidence.** Fusion Engage and Fusion Signal, described by what they do and how they operate, with honest status.
4. **How an engagement runs.** Discovery, milestones, ownership, handover.
5. **Why Axion is run this way.** The philosophy, on About only. The venture model, on Ventures and Nexus.
6. **How to start.** Contact.

Do not put philosophy above evidence on the home page. Do not repeat the engagement steps on more than one page. Do not restate the philosophy in the services copy.

## Page responsibilities

| Page | Job | Must not |
|---|---|---|
| Home | Explain the business, show two pieces of evidence, route to services and contact | Carry the full philosophy, repeat the engagement steps |
| Services | Explain the four service lines and how an engagement runs | Argue with unnamed competitors, restate the philosophy |
| Work | Introduce the two case studies and the archive | Claim outcomes that are not evidenced |
| Engage | Explain participation, governance records, engineering decisions and status | Use governance language without explaining it, overclaim production readiness |
| Signal | Explain ingestion, review, publishing and operations | Call it a model wrapper, claim exactly-once or verified production |
| Ventures | Explain why Axion builds products and how Nexus is intended to work | Present a prototype as a company |
| Nexus | Describe the product, the model constraint and the status | Claim users, revenue or a launch date |
| About | Explain the founder, the operating philosophy and what it means for clients | Invent a dramatic origin story, preach |
| Contact | Make the first step clear and set expectations | Add qualification friction |

## Claims register

| Claim | Status | Wording |
|---|---|---|
| Fusion Engage is in production | Verified: production URL, cutover record | "In production" |
| Fusion Signal is deployed | Verified: repository records an internal Coolify deployment; docs describe source behaviour, not verified production | "Internal deployment" |
| Signal auto-approval is off by default | Verified in code | "Off by default" |
| Signal is exactly-once | Not true | Do not claim. Say "retry protection, not exactly-once" |
| Nexus status and claims | In progress; no users or revenue claimed | "In progress". Nexus has no authorisation to take deposits and offers no financial products. |
| Fusion work is genuine engineering work | Verified in the Fusion repositories and live deployments | Describe the problem, the system, the engineering and the outcome. State relationship or payment details only where legally required or material to a specific claim. |
| Axion replies to enquiries | Commitment, not a named assignment | "We'll get back to you, usually within two business days." |
| Axion has a large team | Not true | "Small studio" |
| Axion has delivered outcomes for unnamed clients | Not evidenced | Do not claim |
| Response within two business days | A commitment, not a guarantee | "We aim to reply within two business days" |

## Review tests

Before publishing a paragraph, ask:

1. Does it tell the reader something they did not know about Axion's work?
2. Could it appear on another studio's site without changes? If yes, replace it with a specific fact.
3. Is the claim evidenced, qualified, or removed?
4. Does it end on a fact rather than a flourish?
5. Would we say it in a client meeting without sounding rehearsed?
6. Does it keep internal QA logs separate from customer-facing writing while preserving exact evidence and limits (D15)?

If a paragraph fails two or more, cut it. A shorter page with specific work is stronger than a longer page with a philosophy.
