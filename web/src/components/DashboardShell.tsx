'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  BookOpenCheck,
  CreditCard,
  MessagesSquare,
  UserRound,
  CalendarClock,
  Wallet,
  Users,
  GitMerge,
  Banknote,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Globe2,
} from 'lucide-react';
import { User, Role, apiFetch, clearSession, getStoredUser, getToken } from '@/lib/api';
import { Avatar, Logo, LogoMark } from '@/components/ui';
import { tzShort } from '@/lib/format';

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

const NAV: Record<Role, NavItem[]> = {
  parent: [
    { href: '/parent', label: 'Overview', icon: LayoutDashboard },
    { href: '/parent/lessons', label: 'Lessons & notes', icon: BookOpenCheck },
    { href: '/parent/billing', label: 'Plans & credits', icon: CreditCard },
    { href: '/messages', label: 'Messages', icon: MessagesSquare },
  ],
  tutor: [
    { href: '/tutor', label: 'Teaching', icon: LayoutDashboard },
    { href: '/tutor/availability', label: 'Availability', icon: CalendarClock },
    { href: '/tutor/earnings', label: 'Earnings', icon: Wallet },
    { href: '/tutor/profile', label: 'Profile & bank', icon: UserRound },
    { href: '/messages', label: 'Messages', icon: MessagesSquare },
  ],
  admin: [
    { href: '/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/admin/tutors', label: 'Tutors', icon: Users },
    { href: '/admin/matching', label: 'Matching', icon: GitMerge },
    { href: '/admin/payouts', label: 'Payouts', icon: Banknote },
    { href: '/admin/safety', label: 'Safety & audit', icon: ShieldCheck },
    { href: '/messages', label: 'Messages', icon: MessagesSquare },
  ],
};

const ROLE_LABEL: Record<Role, string> = {
  parent: 'Parent',
  tutor: 'Tutor',
  admin: 'Admin',
};

const UserContext = createContext<User | null>(null);
export const useUser = () => useContext(UserContext);

interface DashboardShellProps {
  expectedRole: Role | 'any';
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  eyebrow?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  bare?: boolean;
}

export function DashboardShell({ expectedRole, title, subtitle, eyebrow, actions, children, bare = false }: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    if (!getToken() || !stored) {
      router.replace('/login');
      return;
    }
    if (expectedRole !== 'any' && stored.role !== expectedRole) {
      router.replace(`/${stored.role}`);
      return;
    }
    setUser(stored);
  }, [expectedRole, router]);

  useEffect(() => setDrawer(false), [pathname]);

  async function handleLogout() {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    clearSession();
    router.push('/login');
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <LogoMark className="h-12 w-12 animate-pulse text-2xl" />
      </div>
    );
  }

  const items = NAV[user.role];

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center px-6">
        <Logo dark href={`/${user.role}`} />
      </div>

      <div className="px-4">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5">
          <p className="eyebrow !text-[10px] !text-white/40">Workspace</p>
          <p className="mt-0.5 flex items-center gap-2 text-sm font-semibold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-sauce-400" />
            {ROLE_LABEL[user.role]} portal
          </p>
        </div>
      </div>

      <nav className="mt-6 flex-1 space-y-1 px-3">
        {items.map((item) => {
          const active = item.href === `/${user.role}` ? pathname === item.href : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-all ${
                active ? 'bg-white text-ink-900 shadow-soft' : 'text-white/60 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <item.icon className={`h-[18px] w-[18px] ${active ? 'text-sauce-500' : 'text-white/40 group-hover:text-white/80'}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <Avatar name={user.fullName} size="md" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{user.fullName.replace(' (Admin)', '')}</p>
            <p className="flex items-center gap-1 text-xs text-white/40">
              <Globe2 className="h-3 w-3" /> {tzShort(user.timezone)}
            </p>
          </div>
          <button onClick={handleLogout} className="rounded-full p-2 text-white/40 transition-colors hover:bg-white/10 hover:text-white" aria-label="Sign out" title="Sign out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <UserContext.Provider value={user}>
      <div className="min-h-screen bg-paper">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] bg-ink-900 lg:block">
          <div className="graph-paper-dark pointer-events-none absolute inset-0 opacity-40" />
          <div className="relative h-full">{sidebar}</div>
        </aside>

        {/* Mobile top bar */}
        <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-paper/90 px-4 backdrop-blur-xl lg:hidden">
          <Logo href={`/${user.role}`} />
          <button onClick={() => setDrawer(true)} className="rounded-full p-2 hover:bg-ink-900/5" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-ink-950/50" onClick={() => setDrawer(false)} />
            <aside className="absolute inset-y-0 left-0 w-[280px] animate-rise bg-ink-900">
              <button onClick={() => setDrawer(false)} className="absolute right-3 top-5 z-10 rounded-full p-2 text-white/60 hover:bg-white/10" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
              {sidebar}
            </aside>
          </div>
        )}

        <main className="lg:pl-[264px]">
          {bare ? (
            children
          ) : (
            <div className="mx-auto max-w-[1180px] px-5 pb-20 pt-8 sm:px-8 lg:pt-12">
              <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="animate-rise">
                  {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
                  <h1 className="font-display text-[2rem] font-semibold leading-tight tracking-tight text-ink-900 sm:text-[2.6rem]">{title}</h1>
                  {subtitle && <p className="mt-2 max-w-2xl text-[15px] text-ink-500">{subtitle}</p>}
                </div>
                {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
              </header>
              {children}
            </div>
          )}
        </main>
      </div>
    </UserContext.Provider>
  );
}
