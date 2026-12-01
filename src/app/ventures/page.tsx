import Link from 'next/link';
import { EditorialSection, PageIntro, VentureRow } from '@/components/editorial';
import { pageMetadata } from '@/lib/site';
import { ventures } from '@/lib/ventures';

export const metadata = pageMetadata('/ventures', 'Ventures', 'Explore Nexus Mutual, MunchRun and other work from the Axion Ventures studio.');

export default function Ventures() {
  return (
    <>
      <PageIntro label="Ventures" title="Better alternatives for everyday life.">
        <p>We look for problems worth solving and test whether a business can make money by improving outcomes for the people it serves.</p>
      </PageIntro>
      <div className="frame">{ventures.map(venture => <VentureRow key={venture.slug} venture={venture} />)}</div>
      <EditorialSection title="Other studio work">
        <ul>
          <li><Link href="/ventures/tie">Transport Inequality Engine</Link> · Public transport access research and tooling.</li>
          <li><Link href="/ventures/zetto">Zetto</Link> · Japanese language training project.</li>
          <li><Link href="/ventures/sparc">SPARC</Link> · Engineering methodology and tooling.</li>
          <li><Link href="/ventures/magnetlab">MagnetLab</Link> and <Link href="/ventures/merry-berry-acai">Merry Berry Açaí</Link> · Past projects.</li>
        </ul>
        <p><Link href="/policies/venture-development">How we decide what to build</Link></p>
      </EditorialSection>
    </>
  );
}
