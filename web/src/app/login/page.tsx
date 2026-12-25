'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Users, GraduationCap, ShieldCheck } from 'lucide-react';
import { apiFetch, storeSession, User } from '@/lib/api';
import { Logo, Spinner } from '@/components/ui';

const DEMO = [
  { role: 'Parent', email: 'folake.parent@example.com', icon: Users },
  { role: 'Tutor', email: 'chidi.tutor@sauceacad.com', icon: GraduationCap },
  { role: 'Admin', email: 'admin@sauceacad.com', icon: ShieldCheck },
];

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState(params.get('expired') ? 'Your session expired — please sign in again.' : '');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch<{ user: User; accessToken: string }>('/auth/login', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({ email, password }),
      });
      storeSession(data.user, data.accessToken);
      router.push(`/${data.user.role}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-[400px]">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-ink-500">Sign in to your parent, tutor or admin portal.</p>

      {error && <div className="mt-6 rounded-2xl border border-sauce-200 bg-sauce-50 px-4 py-3 text-sm text-sauce-700">{error}</div>}

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input py-3" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <div className="relative">
            <input
              id="password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input py-3 pr-11"
            />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 hover:text-ink-900" aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn btn-ink btn-lg w-full">
          {loading ? <Spinner /> : null}
          Sign in
          {!loading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <div className="mt-10">
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="eyebrow">Demo accounts</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {DEMO.map((d) => (
            <button
              key={d.role}
              type="button"
              onClick={() => {
                setEmail(d.email);
                setPassword('Password123!');
              }}
              className="group rounded-2xl border border-line bg-white p-3 text-left transition-all hover:border-ink-900 hover:shadow-soft"
            >
              <d.icon className="h-4 w-4 text-ink-400 transition-colors group-hover:text-sauce-500" />
              <p className="mt-2 text-sm font-semibold text-ink-900">{d.role}</p>
            </button>
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-ink-400">Click to fill · password Password123!</p>
      </div>

      <p className="mt-10 text-center text-sm text-ink-500">
        New to Sauce Acad?{' '}
        <Link href="/book-assessment" className="font-semibold text-ink-900 underline decoration-sauce-400 decoration-2 underline-offset-4">
          Book a free assessment
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900">
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-12">
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-ink-900 lg:block">
        <div className="graph-paper-dark absolute inset-0" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sauce-500/30 blur-[100px]" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-saffron-400/20 blur-[100px]" />
        <div className="relative flex h-full flex-col justify-between p-14 text-white">
          <p className="eyebrow !text-white/40">Sauce Acad · Portal</p>
          <div>
            <p className="font-display text-[6rem] leading-none text-sauce-400">“</p>
            <p className="-mt-8 max-w-md text-balance font-display text-4xl font-medium leading-tight tracking-tight">
              Every lesson ends with a note — so nobody ever has to guess how it went.
            </p>
            <div className="mt-12 grid max-w-md grid-cols-3 gap-3">
              {[
                ['∫', 'Calculus'],
                ['√', 'Algebra'],
                ['π', 'Geometry'],
              ].map(([s, l]) => (
                <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <p className="font-display text-3xl text-saffron-300">{s}</p>
                  <p className="mt-2 text-xs text-white/50">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="font-mono text-xs text-white/30">London · Toronto · Lagos</p>
        </div>
      </div>
    </div>
  );
}
