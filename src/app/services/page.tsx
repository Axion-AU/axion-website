import Link from 'next/link';
import { Action, EditorialSection, PageIntro } from '@/components/editorial';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('/services', 'Services', 'Get a second opinion on a codebase, commission a platform assessment or discuss a scoped software project with Axion Ventures.');

export default function Services() {
  return (
    <>
      <PageIntro label="Services" title="Make the next technical decision with confidence.">
        <p>We help organisations assess software, choose a way forward and build or improve systems where our capabilities fit.</p>
        <div className="action-row"><Action href="/assess">Compare assessment options</Action><Action href="/contact?topic=client" secondary>Discuss a project</Action></div>
      </PageIntro>
      <EditorialSection title="Platform assessment">
        <p><strong>A$490 second opinion.</strong> A written engineering view on one decision, with three working days from access.</p>
        <p><strong>A$9,900 platform discovery.</strong> A two-week assessment of what you have, what needs attention and where to invest next.</p>
        <p><Link href="/assess">Compare scope and deliverables</Link></p>
      </EditorialSection>
      <EditorialSection title="Scoped engineering work">
        <p>Talk to us about a difficult integration, a workflow that needs improving or a software project whose scope is still unclear. We can help work through the options and agree what we can deliver.</p>
        <p>Before work starts, we agree on the outputs, price and responsibilities. If another provider is a better fit or the risks exceed what we can manage, we’ll say so.</p>
      </EditorialSection>
      <EditorialSection title="Why we take on client work">
        <p>Client work solves immediate problems for organisations while helping fund the ventures we build ourselves. You can take our assessment findings to any build partner.</p>
        <p><Link href="/policies/commercial">Read our commercial commitments</Link></p>
      </EditorialSection>
    </>
  );
}
