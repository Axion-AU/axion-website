import { Action, EditorialSection, PageIntro } from '@/components/editorial';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('/assess', 'Platform discovery and assessment',
  'A$490 second opinion or A$9,900 platform discovery. Understand what you have and decide what to repair, consolidate or fund next.');

const tiers = [
  { topic: 'second-opinion', title: 'Second opinion', price: 'A$490', duration: 'Fixed fee · Three working days from access',
    description: 'A one-page written engineering assessment of a specific decision. Share read-only repository access and a short description of what you’re deciding. We send the findings by email.' },
  { topic: 'discovery', title: 'Platform discovery', price: 'A$9,900', duration: 'Fixed fee · Two weeks from access',
    description: 'A full assessment with a written update in week one, a closing walkthrough and one round of revisions. You leave with findings you can act on or take to another build partner.' },
];

export default function Assess() {
  return (
    <>
      <PageIntro label="Platform assessment" title="Know what you have before you rebuild.">
        <p>Get an engineering assessment in plain English before you commit to a rebuild, a repair or a new round of investment.</p>
      </PageIntro>
      <div className="frame">
        <div className="assessment-grid">
          {tiers.map(tier => (
            <section className="assessment-tier prose-flow" key={tier.topic}>
              <h2>{tier.title}</h2>
              <p className="price">{tier.price}</p>
              <p className="state">{tier.duration}</p>
              <p>{tier.description}</p>
              <Action href={`/contact?topic=${tier.topic}`}>Enquire about {tier.title.toLowerCase()}</Action>
            </section>
          ))}
        </div>
        <p className="section-end">Fees in Australian dollars, excluding GST. We confirm the scope and fee in writing before starting or changing the work.</p>
      </div>
      <EditorialSection title="What platform discovery delivers">
        <ul>
          <li>A plain-English inventory of what exists, what is duplicated and how access works.</li>
          <li>A recommended course of action and the reasoning behind it.</li>
          <li>A prioritised list of issues, with an indication of effort.</li>
          <li>A recommendation on what to fund first and whom it should serve.</li>
          <li>A costed brief with scope, assumptions and risks for a build partner.</li>
        </ul>
        <p>The assessment identifies issues that need further assurance. It provides no certification that a platform is safe for live use.</p>
      </EditorialSection>
    </>
  );
}
