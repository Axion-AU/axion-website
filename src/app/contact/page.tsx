import Link from 'next/link';
import { ContactForm } from '@/components/contact-form';
import { EditorialSection, PageIntro } from '@/components/editorial';
import { topics } from '@/lib/contact';
import { email, pageMetadata } from '@/lib/site';

export const metadata = pageMetadata('/contact', 'Contact', 'Contact Axion Ventures about client work, partnerships, products or our public policies.');

export default async function Contact({ searchParams }: { searchParams: Promise<{ topic?: string | string[] }> }) {
  const { topic } = await searchParams;
  const selected = topics.find(([key]) => key === topic) ?? topics[0];
  return (
    <>
      <PageIntro label="Contact" title="Talk to Axion.">
        <p>Tell us what you’re trying to do and where you’d like our help. You can ask about a client project, a venture, a partnership or a policy.</p>
      </PageIntro>
      <EditorialSection title="Send an enquiry">
        <p>Email <a href={`mailto:${email}?subject=${encodeURIComponent(selected[1])}`}>{email}</a> or use this form.</p>
        <p>We use your details to respond. Please leave out passwords and sensitive records. <Link href="/policies/privacy">Read our privacy policy</Link>.</p>
        <ContactForm key={selected[0]} topic={selected[0]} />
      </EditorialSection>
    </>
  );
}
