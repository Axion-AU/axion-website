import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { posts, getPost } from '@/content/writing';
import type { Block } from '@/content/writing';

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/writing/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      url: `https://axionventures.com.au/writing/${post.slug}`,
      publishedTime: post.date,
    },
  };
}

const serifStyle = { fontFamily: '"Instrument Serif", Georgia, serif' };
const monoStyle = { fontFamily: '"DM Mono", monospace' };
const bodyStyle = { fontFamily: '"DM Sans", sans-serif', fontWeight: 300 };

function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function renderBlock(block: Block, i: number) {
  if (block.type === 'h2') {
    return (
      <h2 key={i} className="text-2xl md:text-3xl text-[#1C1917] mt-12 mb-3" style={serifStyle}>
        {block.text}
      </h2>
    );
  }
  if (block.type === 'ul') {
    return (
      <ul key={i} className="my-5 list-disc pl-5 space-y-2 text-[#44403C]" style={bodyStyle}>
        {block.items.map((item, j) => (
          <li key={j}>{item}</li>
        ))}
      </ul>
    );
  }
  if (block.type === 'quote') {
    return (
      <blockquote
        key={i}
        className="my-6 border-l-2 pl-4 text-[#44403C] italic"
        style={{ ...bodyStyle, borderColor: '#2563EB' }}
      >
        {block.text}
      </blockquote>
    );
  }
  if (block.type === 'code') {
    return (
      <pre
        key={i}
        className="my-6 overflow-x-auto rounded border bg-white p-4 text-sm text-[#1C1917]"
        style={{ ...monoStyle, borderColor: 'rgba(28,25,23,0.12)' }}
      >
        <code>{block.text}</code>
      </pre>
    );
  }
  return (
    <p key={i} className="my-4 text-[17px] leading-relaxed text-[#44403C]" style={bodyStyle}>
      {block.text}
    </p>
  );
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    mainEntityOfPage: `https://axionventures.com.au/writing/${post.slug}`,
    author: { '@type': 'Organization', name: 'Axion Ventures', url: 'https://axionventures.com.au' },
    publisher: { '@type': 'Organization', name: 'Axion Ventures', url: 'https://axionventures.com.au' },
  };

  return (
    <article className="container mx-auto max-w-screen-xl px-4 py-16 md:py-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="max-w-2xl">
        <Link
          href="/writing"
          className="text-[10px] uppercase tracking-[0.12em] text-[#78716C] hover:text-[#2563EB]"
          style={monoStyle}
        >
          ← Writing
        </Link>

        <h1 className="text-[clamp(2rem,5vw,3rem)] leading-tight text-[#1C1917] mt-6 mb-3" style={serifStyle}>
          {post.title}
        </h1>

        <p className="text-[10px] uppercase tracking-[0.12em] text-[#78716C] mb-8" style={monoStyle}>
          {formatDate(post.date)} · {post.category} · {post.readingMinutes} min read
        </p>

        <div>{post.blocks.map(renderBlock)}</div>

        <div className="mt-16 border-t pt-8" style={{ borderColor: 'rgba(28,25,23,0.08)' }}>
          <p className="text-sm text-[#78716C] mb-3" style={bodyStyle}>
            Axion Ventures is a software studio in Melbourne. We read AI-built codebases and tell
            you what it will cost to own them.
          </p>
          <Link href="/assess" className="text-sm text-[#2563EB] hover:underline" style={bodyStyle}>
            Get a structural read of your repository →
          </Link>
        </div>
      </div>
    </article>
  );
}
