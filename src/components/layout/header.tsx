'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/components/logo';
import { navigation } from '@/lib/site';

export function Header() {
  const path = usePathname();
  const [expanded, setExpanded] = useState(false);

  return (
    <header className="site-header">
      <div className="frame header-inner">
        <Link href="/" className="wordmark" onClick={() => setExpanded(false)}>
          <Logo aria-hidden="true" /> Axion Ventures
        </Link>
        <button type="button" className="menu-toggle" aria-expanded={expanded} aria-controls="primary-nav" onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Close menu' : 'Menu'}
        </button>
        <nav id="primary-nav" aria-label="Primary" data-expanded={expanded}>
          {navigation.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}
              data-active={path === href || path.startsWith(href + '/') || (href === '/services' && path === '/assess')}
              onClick={() => setExpanded(false)}>{label}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
