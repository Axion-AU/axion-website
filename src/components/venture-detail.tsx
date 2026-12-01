import { Action, EditorialSection, PageIntro } from '@/components/editorial';
import { ventures } from '@/lib/ventures';

export function VentureDetail({ venture }: { venture: (typeof ventures)[number] }) {
  return (
    <>
      <PageIntro title={venture.name} label={venture.status}><p>{venture.description}</p></PageIntro>
      <EditorialSection title="The problem"><p>{venture.problem}</p></EditorialSection>
      <EditorialSection title="What we would build"><p>{venture.proposal}</p></EditorialSection>
      <EditorialSection title="How the business would work"><p>{venture.economics}</p></EditorialSection>
      <EditorialSection title="Current status">
        <p>{venture.availability}</p>
        <Action href={`/contact?topic=${venture.slug}`} secondary>Ask about {venture.name}</Action>
      </EditorialSection>
    </>
  );
}
