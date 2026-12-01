import { notFound } from 'next/navigation';
import { Action, EditorialSection, PageIntro } from '@/components/editorial';
import { policies } from '@/lib/policies';
import { pageMetadata } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return policies.map(({ slug }) => ({ slug }));
}

async function getPolicy(params: Props['params']) {
  const { slug } = await params;
  const policy = policies.find(item => item.slug === slug);
  if (!policy) notFound();
  return policy;
}

export async function generateMetadata({ params }: Props) {
  const { slug, title, summary } = await getPolicy(params);
  return pageMetadata(`/policies/${slug}`, title, summary);
}

export default async function PolicyPage({ params }: Props) {
  const policy = await getPolicy(params);
  return (
    <>
      <PageIntro label="Public policies" title={policy.title}><p>{policy.summary}</p></PageIntro>
      <EditorialSection title="Our commitments">{policy.commitments.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</EditorialSection>
      {policy.aims && <EditorialSection title="What we aim for"><p>{policy.aims}</p></EditorialSection>}
      <div className="frame section-end action-row">
        <Action href="/policies" secondary>All policies</Action>
        <Action href="/contact?topic=policy" secondary>Ask a question or raise a concern</Action>
      </div>
    </>
  );
}
