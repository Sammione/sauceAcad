'use client';

import { useEffect, useRef, useState } from 'react';
import { Save, Landmark, FileText, Upload, ShieldCheck, BadgeCheck, IdCard, ScrollText } from 'lucide-react';
import { DashboardShell, useUser } from '@/components/DashboardShell';
import { apiFetch } from '@/lib/api';
import { Avatar, Badge, Panel, Skeleton, Spinner, StatusBadge, errMsg, useFlash } from '@/components/ui';
import { naira } from '@/lib/format';
import type { TutorProfile } from '@/lib/types';

const DOC_TYPES = [
  { value: 'id_card', label: 'Government ID', icon: IdCard },
  { value: 'certificate', label: 'Degree / teaching certificate', icon: ScrollText },
  { value: 'police_check', label: 'Police character certificate', icon: ShieldCheck },
] as const;

const BANKS = [
  ['058', 'GTBank'],
  ['044', 'Access Bank'],
  ['011', 'First Bank'],
  ['033', 'UBA'],
  ['057', 'Zenith Bank'],
  ['214', 'FCMB'],
  ['070', 'Fidelity Bank'],
  ['232', 'Sterling Bank'],
  ['035', 'Wema Bank'],
  ['50211', 'Kuda'],
  ['999992', 'OPay'],
  ['999991', 'PalmPay'],
  ['50515', 'Moniepoint'],
];

function Profile() {
  const user = useUser()!;
  const { flash, flashNode } = useFlash();
  const [profile, setProfile] = useState<TutorProfile | null>(null);
  const [bio, setBio] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [experienceYears, setExperienceYears] = useState(0);
  const [introVideoUrl, setIntroVideoUrl] = useState('');
  const [bankCode, setBankCode] = useState('058');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [saving, setSaving] = useState<'profile' | 'bank' | 'doc' | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [docType, setDocType] = useState<(typeof DOC_TYPES)[number]['value']>('id_card');

  useEffect(() => {
    apiFetch<{ profile: TutorProfile }>('/tutor/profile')
      .then(({ profile: p }) => {
        if (!p) return;
        setProfile(p);
        setBio(p.bio || '');
        setQualifications(p.qualifications || '');
        setExperienceYears(p.experienceYears || 0);
        setIntroVideoUrl(p.introVideoUrl || '');
        if (p.bankAccount) {
          setBankCode(p.bankAccount.bankCode);
          setAccountName(p.bankAccount.accountName);
        }
      })
      .catch((e) => flash(errMsg(e), 'error'));
  }, [flash]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving('profile');
    try {
      const res = await apiFetch<{ profile: TutorProfile }>('/tutor/profile', {
        method: 'PATCH',
        body: JSON.stringify({ bio, qualifications, experienceYears, introVideoUrl }),
      });
      setProfile((p) => (p ? { ...p, ...res.profile } : p));
      flash('Profile saved and sent for review.');
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setSaving(null);
    }
  }

  async function saveBank(e: React.FormEvent) {
    e.preventDefault();
    setSaving('bank');
    try {
      const bankName = BANKS.find(([c]) => c === bankCode)?.[1] || 'Bank';
      const res = await apiFetch<{ bankAccount: TutorProfile['bankAccount'] }>('/tutor/bank-account', {
        method: 'PUT',
        body: JSON.stringify({ bankCode, bankName, accountNumber, accountName }),
      });
      setProfile((p) => (p ? { ...p, bankAccount: res.bankAccount } : p));
      setAccountNumber('');
      flash('Bank account saved securely.');
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setSaving(null);
    }
  }

  async function uploadDoc(file: File) {
    setSaving('doc');
    try {
      const fileKey = `tutor-docs/${profile?.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
      const res = await apiFetch<{ document: TutorProfile['documents'][number] }>('/tutor/documents', {
        method: 'POST',
        body: JSON.stringify({ docType, fileKey }),
      });
      setProfile((p) => (p ? { ...p, documents: [...p.documents, res.document] } : p));
      flash('Document submitted for verification.');
    } catch (e) {
      flash(errMsg(e), 'error');
    } finally {
      setSaving(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  if (!profile) return <Skeleton className="h-[600px]" />;

  return (
    <>
      {flashNode}
      {/* Identity strip */}
      <div className="card mb-6 flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <Avatar name={user.fullName} size="xl" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-2xl font-semibold">{user.fullName}</h2>
            <StatusBadge status={profile.status} />
          </div>
          <p className="mt-1 text-sm text-ink-500">{profile.qualifications || 'Add your qualifications below'}</p>
        </div>
        <div className="flex gap-6 sm:text-right">
          <div>
            <p className="eyebrow">Rate</p>
            <p className="font-display text-2xl font-semibold">{naira(profile.hourlyRateNgnKobo)}</p>
          </div>
          <div>
            <p className="eyebrow">Experience</p>
            <p className="font-display text-2xl font-semibold">{profile.experienceYears} yrs</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel title="Teaching profile" description="Parents see a version of this when you’re matched." className="lg:col-span-3">
          <form onSubmit={saveProfile} className="space-y-5">
            <div>
              <label className="label">Short bio</label>
              <textarea rows={5} minLength={10} value={bio} onChange={(e) => setBio(e.target.value)} className="input resize-none" placeholder="Your teaching style, who you love teaching, results you’re proud of…" />
              <p className="hint">{bio.length}/1000</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
              <div>
                <label className="label">Qualifications</label>
                <input value={qualifications} onChange={(e) => setQualifications(e.target.value)} className="input" placeholder="BSc Mathematics, PGDE" />
              </div>
              <div>
                <label className="label">Years teaching</label>
                <input type="number" min={0} max={50} value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} className="input" />
              </div>
            </div>
            <div>
              <label className="label">Intro video URL</label>
              <input type="url" value={introVideoUrl} onChange={(e) => setIntroVideoUrl(e.target.value)} className="input" placeholder="https://loom.com/… or unlisted YouTube" />
              <p className="hint">60–90 seconds introducing yourself. Families love this.</p>
            </div>
            <div className="flex justify-end border-t border-line pt-5">
              <button type="submit" disabled={saving === 'profile'} className="btn btn-ink">
                {saving === 'profile' ? <Spinner /> : <Save className="h-4 w-4" />} Save profile
              </button>
            </div>
          </form>
        </Panel>

        <div className="space-y-6 lg:col-span-2">
          <Panel title={<span id="documents">Verification documents</span>} description="Required before your first lesson.">
            <ul className="space-y-2">
              {DOC_TYPES.map((t) => {
                const docs = profile.documents.filter((d) => d.docType === t.value);
                const latest = docs[docs.length - 1];
                return (
                  <li key={t.value} className="flex items-center gap-3 rounded-2xl border border-line bg-paper-50 p-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-ink-500 shadow-ring">
                      <t.icon className="h-4 w-4" />
                    </span>
                    <p className="flex-1 text-sm font-medium">{t.label}</p>
                    {latest ? <StatusBadge status={latest.status} /> : <Badge>Missing</Badge>}
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex gap-2">
              <select value={docType} onChange={(e) => setDocType(e.target.value as typeof docType)} className="input flex-1 py-2 text-[13px]">
                {DOC_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              <input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => e.target.files?.[0] && uploadDoc(e.target.files[0])} />
              <button type="button" onClick={() => fileRef.current?.click()} disabled={saving === 'doc'} className="btn btn-outline btn-sm">
                {saving === 'doc' ? <Spinner /> : <Upload className="h-3.5 w-3.5" />} Upload
              </button>
            </div>
          </Panel>

          <Panel title={<span id="bank">NGN payout account</span>} description="Encrypted at rest. Used for twice-monthly payouts.">
            {profile.bankAccount && (
              <div className="mb-5 flex items-center gap-3 rounded-2xl bg-ink-900 p-4 text-white">
                <Landmark className="h-5 w-5 text-saffron-300" />
                <div className="flex-1">
                  <p className="text-sm font-semibold">{profile.bankAccount.accountName}</p>
                  <p className="text-xs text-white/50">{profile.bankAccount.bankName} · ••••••••••</p>
                </div>
                {profile.bankAccount.verified ? (
                  <span className="chip bg-sage-500/20 text-sage-200">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified
                  </span>
                ) : (
                  <span className="chip bg-white/10 text-white/70">Verifying</span>
                )}
              </div>
            )}
            <form onSubmit={saveBank} className="space-y-4">
              <div>
                <label className="label">Bank</label>
                <select value={bankCode} onChange={(e) => setBankCode(e.target.value)} className="input">
                  {BANKS.map(([c, n]) => (
                    <option key={c} value={c}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Account number</label>
                  <input required inputMode="numeric" pattern="\d{10}" maxLength={10} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))} className="input font-mono tracking-wider" placeholder="0123456789" />
                </div>
                <div>
                  <label className="label">Account name</label>
                  <input required value={accountName} onChange={(e) => setAccountName(e.target.value)} className="input" placeholder={user.fullName} />
                </div>
              </div>
              <button type="submit" disabled={saving === 'bank'} className="btn btn-ink w-full">
                {saving === 'bank' ? <Spinner /> : <FileText className="h-4 w-4" />}
                {profile.bankAccount ? 'Update bank account' : 'Save bank account'}
              </button>
            </form>
          </Panel>
        </div>
      </div>
    </>
  );
}

export default function TutorProfilePage() {
  return (
    <DashboardShell expectedRole="tutor" eyebrow="Tutor portal" title="Profile & bank" subtitle="How families see you, your verification documents and where we send your pay.">
      <Profile />
    </DashboardShell>
  );
}
