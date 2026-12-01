import Link from 'next/link';
import { EditorialSection, PageIntro } from '@/components/editorial';
import { policies } from '@/lib/policies';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('/policies', 'Public policies', 'Read Axion’s business, AI, privacy, commercial and product commitments and find out how to raise a concern.');

export default function Policies() {
  return (
    <>
      <PageIntro label="Public policies" title="What you can hold us to.">
        <p>These policies set out our operating commitments. Where we describe an aim, it is labelled as such. The terms for a particular engagement or product set out what we agree to deliver.</p>
      </PageIntro>
      <ul className="policy-index frame">
        {policies.map(policy => <li key={policy.slug}><Link className="text-link" href={`/policies/${policy.slug}`}>{policy.title}</Link><p>{policy.summary}</p></li>)}
      </ul>
      <EditorialSection title="Raise a concern">
        <p>If you think we’ve fallen short of a commitment or you have a question about your information, <Link href="/contact?topic=policy">contact us about a policy or privacy concern</Link>.</p>
      </EditorialSection>
    </>
  );
}
