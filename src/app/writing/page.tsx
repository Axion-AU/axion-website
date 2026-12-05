import type { Metadata } from 'next';
import Link from 'next/link';
import { posts } from '@/content/writing';

export const metadata: Metadata = {
  title: 'Writing',
  description:
    'Notes on building software with AI: what breaks, what it costs, and what we do about it at Axion Ventures.',
  alternates: { canonical: '/writing' },
};

const monoStyle = { fontFamily: '"DM Mono", monospace' };
const serifStyle = { fontFamily: '"Instrument Serif", Georgia, serif' };

function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function WritingIndexPage() {
  return (
    <div className="container mx-auto max-w-screen-xl px-4 py-16 md:py-24">
      <div className="mb-16 max-w-2xl">
        <p className="text-[10px] uppercase tracking-[0.12em] text-[#78716C] mb-4" style={monoStyle}>
          Writing
        </p>
        <h1
          className="text-[clamp(2rem,5vw,3rem)] leading-tight text-[#1C1917] mb-4"
          style={serifStyle}
        >
          What we find, and what it costs
        </h1>
        <p className="text-[#44403C]" style={{ fontFamily: '"DM Sans", sans-serif', fontWeight: 300 }}>
          Short reports from the work. No launch announcements, no thought leadership. Where a
          number appears, it comes from something we read or measured.
        </p>
      </div>

      <div className="border-t" style={{ borderColor: 'rgba(28,25,23,0.08)' }}>
        {posts.map((post) => (
          <article
            key={post.slug}
            className="border-b py-8 md:grid md:grid-cols-[10rem_1fr] md:gap-8"
            style={{ borderColor: 'rgba(28,25,23,0.08)' }}
          >
            <div className="mb-2 md:mb-0">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#78716C]" style={monoStyle}>
                {formatDate(post.date)}
              </p>
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#A8A29E] mt-1" style={monoStyle}>
                {post.category} · {post.readingMinutes} min
              </p>
            </div>
            <div>
              <h2 className="text-2xl leading-snug text-[#1C1917] mb-2" style={serifStyle}>
                <Link href={`/writing/${post.slug}`} className="hover:text-[#2563EB] transition-colors">
                  {post.title}
                </Link>
              </h2>
              <p
                className="text-[#44403C] max-w-2xl"
                style={{ fontFamily: '"DM Sans", sans-serif', fontWeight: 300 }}
              >
                {post.description}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
