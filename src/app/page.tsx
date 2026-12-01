import Link from 'next/link';
import { Action, EditorialSection, VentureRow } from '@/components/editorial';
import { pageMetadata } from '@/lib/site';
import { ventures } from '@/lib/ventures';

export const metadata = pageMetadata('/', 'Axion Ventures | Independent Australian Venture Studio',
  'Axion Ventures builds profitable businesses that improve everyday life. Explore our ventures and get help with technical decisions and software projects.');

export default function Home() {
  return (
    <>
      <section className="home-hero frame">
        <div>
          <p className="eyebrow">Independent Australian venture studio</p>
          <h1>Better businesses. <em>Better outcomes.</em></h1>
          <p className="lede">We build profitable businesses that make everyday life better. We look for systems that let people down and build commercially sustainable alternatives.</p>
          <div className="action-row">
            <Action href="/ventures">Explore our ventures</Action>
            <Action href="/services" secondary>Work with us</Action>
          </div>
        </div>
        <figure className="model">
          <figcaption>How we build a business</figcaption>
          <ol>
            <li>Find a problem worth solving</li>
            <li>Make life better for the people affected</li>
            <li>Earn from the value we create</li>
            <li>Reinvest in better solutions</li>
          </ol>
          <p>Our business should do better when the people it serves do better.</p>
        </figure>
      </section>
      <div className="section-tint">
        <section className="home-section frame">
          <h2>Two ventures, one principle</h2>
          <p className="lede">In finance and food delivery, the opportunity is to build a business whose success depends on better outcomes for the people who use it.</p>
          {ventures.map(venture => <VentureRow key={venture.slug} venture={venture} />)}
        </section>
      </div>
      <EditorialSection title="What profit makes possible">
        <p>Profit gives us the independence to build, pay people fairly and take on problems that need more time and capital. We start with the people affected, test what could work and build what’s missing.</p>
        <p><Link href="/about">Read about our purpose and principles</Link></p>
      </EditorialSection>
      <EditorialSection title="Have a difficult technical decision?">
        <p>We help organisations assess existing software, work out what to build and improve the systems they rely on. Start with a fixed-fee second opinion or a full platform assessment.</p>
        <Action href="/assess">See assessment options</Action>
      </EditorialSection>
    </>
  );
}
