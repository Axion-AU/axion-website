# Axion Ventures website

The public site for Axion Ventures, an independent venture studio based in Melbourne. Built with the Next.js App Router for Cloudflare.

## Development

Use Node 22 or later. Run `npm ci`, then `npm run dev`. Run `npm run lint`, `npm run build`, and `npm run typecheck` before shipping. The build generates route types used by TypeScript.

`npm run preview` builds and runs the OpenNext worker locally. Use the existing OpenNext deploy command for the production domain. Prerendered content uses the Cloudflare Static Assets cache, which OpenNext populates during preview and deploy.

## Content and routes

- `/about` contains the studio charter. `/ventures` introduces the venture model and links to individual ventures and past projects.
- `/services` introduces client work. `/assess` describes the fixed-fee assessment tiers. Each tier opens `/contact` with the relevant enquiry topic selected.
- `src/lib/ventures.ts` and `src/lib/policies.ts` hold the featured venture and public policy content. Use explicit evidence and availability statements for new ventures. Update the sitemap source when adding indexable routes outside these collections.
- `/team`, `/culture`, `/approach` and `/collaborate` redirect to their current destinations. The legacy collaboration endpoint still accepts the earlier form payload.
- Keep operational evidence and the policy consistency register in the private Axion documentation repository.

## Contact delivery

Configure `RESEND_API_KEY` and `FORM_SUBMISSION_EMAIL` in the Cloudflare environment. Set `FORM_FROM_EMAIL` to an address on a Resend-verified domain for production delivery. The default Resend onboarding sender is intended for account testing. The contact page also exposes a direct email address.

Confirm the processor disclosures, sender configuration, delivery and abuse controls in staging before publishing.
