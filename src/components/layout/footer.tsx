import Link from 'next/link';
import { Logo } from '@/components/logo';
import { email, navigation } from '@/lib/site';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="frame footer-main">
        <div>
          <Link href="/" className="wordmark"><Logo aria-hidden="true" /> Axion Ventures</Link>
          <p>Independent venture studio in Melbourne, Australia.</p>
        </div>
        <nav aria-label="Footer">
          {navigation.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
          <Link href="/assess">Platform assessment</Link>
        </nav>
      </div>
      <div className="frame footer-meta">
        <span>© {new Date().getFullYear()} Axion Ventures · ABN 31 279 957 127</span>
        <a href={`mailto:${email}`}>{email}</a>
        <a href="https://github.com/axion-au">GitHub</a>
      </div>
    </footer>
  );
}
