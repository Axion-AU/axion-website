import Link from 'next/link';
import type { ReactNode } from 'react';

export function PageIntro({ label, title, children }: { label?: string; title: string; children: ReactNode }) {
  return (
    <header className="page-intro frame">
      {label && <p className="eyebrow">{label}</p>}
      <h1>{title}</h1>
      <div className="lede">{children}</div>
    </header>
  );
}

export function EditorialSection({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  return (
    <section className="editorial-section frame" id={id}>
      <h2>{title}</h2>
      <div className="prose-flow">{children}</div>
    </section>
  );
}

export function Action({ href, children, secondary = false }: { href: string; children: ReactNode; secondary?: boolean }) {
  return <Link className={secondary ? 'action action-secondary' : 'action'} href={href}>{children}</Link>;
}

export function VentureRow({ venture }: { venture: { slug: string; name: string; status: string; description: string } }) {
  return (
    <article className="venture-row">
      <div><h3>{venture.name}</h3><p className="state">{venture.status}</p></div>
      <div><p>{venture.description}</p><Link href={`/ventures/${venture.slug}`}>Explore {venture.name}</Link></div>
    </article>
  );
}
