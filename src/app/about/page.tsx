import Link from 'next/link';
import { EditorialSection, PageIntro } from '@/components/editorial';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('/about', 'Our purpose', 'Why Axion builds for-profit ventures, how we use the returns and the principles that guide our decisions.');

export default function About() {
  return (
    <>
      <PageIntro label="Our purpose" title="Build what would make life better.">
        <p>Axion Ventures is an independent, for-profit venture studio founded by Ethan Cornwill in Melbourne. We build software, services and businesses to improve everyday life.</p>
      </PageIntro>
      <EditorialSection title="What we want to achieve">
        <p>We look for problems people have learnt to put up with. A product may be difficult to use, or a business may earn more when its customers stay stuck. We ask what a better alternative would look like, who would benefit and whether we could sustain it commercially.</p>
        <p>We pursue meaningful returns because they buy time and independence, sustain livelihoods and fund better products and more ambitious work. We judge commercial success in part by what it lets us build and whose lives improve as a result.</p>
      </EditorialSection>
      <EditorialSection title="The principles we work by">
        <h3>Equity of Humanity</h3>
        <p>Everyone deserves dignity, fairness and meaningful opportunity. We look at who benefits, who bears the cost and whether a business improves material conditions for the people it depends on.</p>
        <h3>Personal Liberty</h3>
        <p>People should control their decisions, information and resources. We favour clear terms, usable exports and designs that let people leave or change their minds.</p>
        <h3>Evidentiary Allegiance</h3>
        <p>We test assumptions, distinguish evidence from intent and correct mistakes. We change course or stop when the evidence calls for it.</p>
        <h3>Calibrated Effort</h3>
        <p>We match the effort to the problem. We reuse what works, start with the simplest useful test and build what is genuinely missing.</p>
      </EditorialSection>
      <EditorialSection title="How we work">
        <p>We develop ventures ourselves and collaborate where a partner brings knowledge or capability the venture needs. We use free and open-source software where practical and use AI where it helps us work effectively, with people accountable for the results.</p>
        <p>Ethan brings 13 years of experience in open-source software. His father, an occasional collaborator, brings 32 years in enterprise software environments. Other people in Ethan’s professional network have also contributed to Axion projects. We confirm who will do the work and what we can responsibly take on before agreeing to an engagement.</p>
        <p><Link href="/policies">Read our public commitments</Link></p>
      </EditorialSection>
    </>
  );
}
