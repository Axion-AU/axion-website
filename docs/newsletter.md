# Axion mailing list

One central list for Axion research, benchmarks, free tools and product
news. Subscribers choose topics: research, software assurance, or new
tools and products.

## How it works

- Forms on the site footer, `/newsletter` and `/writing` post to
  `/api/newsletter`.
- The endpoint emails a signed confirmation link (double opt-in).
  Nothing is stored before confirmation.
- Confirming creates or updates a contact in Resend, the email service
  the contact form already uses. Resend holds the list, sends
  broadcasts and provides the unsubscribe link in each broadcast.
- No database or extra secret is needed. Tokens are signed with a key
  derived from `RESEND_API_KEY`; rotating that key invalidates
  outstanding confirmation links (seven-day expiry).

## Sending an edition

1. Write the research or tool announcement first; the email points to it.
2. In Resend, create a broadcast to the relevant segment or the whole
   list. Identify Axion, say why the reader is receiving it, and keep
   the unsubscribe link Resend adds.
3. Cadence: roughly monthly, only when there is something worth sending.
4. Record subscribers, unsubscribes, clicks, enquiries and any revenue
   attributed to the edition.

## One-time setup in Resend (account owner)

Complete this setup before opening subscriptions. Without the properties and segments, confirmed subscribers are saved without their topic choices, although the privacy policy says those choices are stored:

1. Audiences → Segments: create `research`, `assurance` and `products`.
   Copy each segment ID into the Worker's environment variables
   `RESEND_SEGMENT_RESEARCH`, `RESEND_SEGMENT_ASSURANCE` and
   `RESEND_SEGMENT_PRODUCTS`.
2. Audiences → Properties: create text properties `interests`, `source`,
   `consent` and `confirmed_at` so topic choices are stored on each
   contact. Until then the API retry stores the contact without them.
3. Optional: set `NEWSLETTER_FROM_EMAIL` to a dedicated sender on the
   verified domain, for example `research@axionventures.com.au`.
   Otherwise the existing form sender is used.

## Costs

Resend's free marketing tier covers 1,000 contacts with unlimited
broadcasts; transactional email (confirmation messages) is free up to
3,000 a month and 100 a day. Revisit pricing before the list passes
1,000 contacts. Buttondown (free to 100 subscribers, tagging is a paid
add-on) and self-hosted Listmonk were considered and rejected: Resend
is already configured, and Listmonk needs a server and SMTP provider.
