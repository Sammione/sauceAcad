'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X, MessageCircle } from 'lucide-react';
import { Logo } from '@/components/ui';
import { WHATSAPP_NUMBER } from '@/lib/content';

const NAV = [
  { href: '/11-plus-maths', label: '11+ Maths' },
  { href: '/gcse-maths', label: 'GCSE Maths' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/safeguarding', label: 'Safeguarding' },
  { href: '/become-a-tutor', label: 'Teach with us' },
];

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? 'border-b border-line/80 bg-paper/85 backdrop-blur-xl' : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-[14px] font-medium transition-colors ${
                  active ? 'bg-ink-900/[0.06] text-ink-900' : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/login" className="btn btn-ghost">
            Sign in
          </Link>
          <Link href="/book-assessment" className="btn btn-ink">
            Free assessment
            <ArrowUpRight className="h-4 w-4 text-sauce-300" />
          </Link>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-full p-2.5 text-ink-900 hover:bg-ink-900/5 lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="animate-rise border-t border-line bg-paper px-5 pb-6 pt-2 lg:hidden">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="flex items-center justify-between border-b border-line py-4 font-display text-xl text-ink-900">
              {item.label}
              <ArrowUpRight className="h-4 w-4 text-ink-300" />
            </Link>
          ))}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link href="/login" className="btn btn-outline">
              Sign in
            </Link>
            <Link href="/book-assessment" className="btn btn-sauce">
              Free assessment
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink-900 text-white">
      <div className="graph-paper-dark absolute inset-0 opacity-50" />
      <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-20 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo dark />
            <p className="mt-5 max-w-sm text-[15px] leading-7 text-white/60">
              A managed maths tutoring agency for UK and Canadian families — hand-matched specialists, written notes after
              every lesson, and real people behind every match.
            </p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-white/30 hover:text-white"
            >
              <MessageCircle className="h-4 w-4 text-sage-200" /> Chat with us on WhatsApp
            </a>
          </div>

          <FooterCol
            title="Programmes"
            links={[
              ['/11-plus-maths', '11+ Maths'],
              ['/gcse-maths', 'GCSE Maths'],
              ['/book-assessment', 'KS2 / KS3'],
              ['/book-assessment', 'Canada Grades 4–12'],
            ]}
          />
          <FooterCol
            title="Families"
            links={[
              ['/book-assessment', 'Free assessment'],
              ['/pricing', 'Packages & pricing'],
              ['/safeguarding', 'Safeguarding'],
              ['/login', 'Parent sign in'],
            ]}
          />
          <FooterCol
            title="Tutors"
            links={[
              ['/become-a-tutor', 'Teach with us'],
              ['/login', 'Tutor sign in'],
            ]}
          />
        </div>

        <p className="mt-20 select-none font-display text-[18vw] font-semibold leading-[0.8] tracking-tighter text-white/[0.06] lg:text-[11rem]">
          Sauce<span className="text-sauce-500/40">.</span>Acad
        </p>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} Sauce Acad. All rights reserved.</p>
          <p className="font-mono">London · Toronto · Lagos</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="lg:col-span-2 lg:col-start-auto">
      <h4 className="eyebrow !text-white/40">{title}</h4>
      <ul className="mt-4 space-y-3 text-[15px]">
        {links.map(([href, label]) => (
          <li key={label}>
            <Link href={href} className="text-white/75 transition-colors hover:text-white">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WhatsAppFloat() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=Hi%20Sauce%20Acad%2C%20I%27d%20like%20to%20learn%20more%20about%20maths%20tutoring.`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-sage-500 p-3.5 text-white shadow-lift transition-all hover:bg-sage-600 sm:px-4 sm:py-3"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden text-sm font-semibold sm:inline">WhatsApp us</span>
    </a>
  );
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('sauce_cookie_consent')) setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-5 left-5 right-24 z-40 animate-rise rounded-2xl border border-line bg-white p-4 shadow-lift sm:right-auto sm:max-w-sm">
      <p className="text-[13px] leading-5 text-ink-600">
        We only use essential cookies to keep you signed in and secure.
      </p>
      <button
        onClick={() => {
          localStorage.setItem('sauce_cookie_consent', 'accepted');
          setVisible(false);
        }}
        className="btn btn-ink btn-sm mt-3"
      >
        Got it
      </button>
    </div>
  );
}

export function PublicPage({ children, cookie = false }: { children: React.ReactNode; cookie?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
      <WhatsAppFloat />
      {cookie && <CookieBanner />}
    </div>
  );
}
