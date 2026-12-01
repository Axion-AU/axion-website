import { EditorialSection, PageIntro } from '@/components/editorial';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('/ventures/sparc', 'SPARC', 'The engineering workflow and tooling used on Axion projects.');

export default function Sparc() {
  return (
    <>
      <PageIntro label="Engineering tooling" title="SPARC">
        <p>A workflow and set of tools for specifying, planning, developing, refining and completing software projects.</p>
      </PageIntro>
      <EditorialSection title="Where it helps">
        <p>SPARC helps us put requirements in writing, give automated tools a defined scope and verify changes against the intended behaviour. People remain responsible for reviewing the result and deciding what is ready to ship.</p>
        <p><a href="https://github.com/Axion-AU/SPARC-Engine">View the SPARC Engine repository</a></p>
      </EditorialSection>
    </>
  );
}
