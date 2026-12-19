// /dashboard : client sign-in (api/dashboard.js). Email -> 6-digit code -> their websites, each
// with "Change my website" and "Manage my plan". No passwords.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { Shell, Card, Field, Text, Submit, Notice, api } from './ui';

const post = (body) => api('/api/dashboard', { method: 'POST', body: JSON.stringify(body) });

function SignIn({ onDone }) {
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const ask = async (e) => {
    e?.preventDefault();
    setBusy(true);
    setError('');
    const r = await post({ action: 'code', email });
    setBusy(false);
    if (!r.ok) return setError(r.error || 'Something went wrong. Please try again.');
    setStep('code');
  };
  const check = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const r = await post({ action: 'verify', email, code });
    setBusy(false);
    if (!r.ok) return setError(r.error || 'Something went wrong. Please try again.');
    onDone(r);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Client sign-in</h1>
        <p className="text-lg text-slate-600">See your website and ask for changes in one place. No password: we email you a code.</p>
      </header>
      {step === 'email' ? (
        <Card>
          <form onSubmit={ask} className="space-y-5">
            <Field label="Your email" htmlFor="dash-email" hint="The email we have for your business.">
              <Text id="dash-email" type="email" autoComplete="email" required value={email} onChange={setEmail} />
            </Field>
            {error && <p role="alert" className="text-red-800 font-semibold">{error}</p>}
            <Submit busy={busy}>Email me a code</Submit>
          </form>
        </Card>
      ) : (
        <Card>
          <form onSubmit={check} className="space-y-5">
            <p className="text-slate-700" role="status">
              If <strong>{email}</strong> is on our client list, a 6-digit code is on its way. It works for 10 minutes. Not there? Check your Promotions, Spam or Junk folder.
            </p>
            <Field label="Code" htmlFor="dash-code">
              <Text id="dash-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required value={code} onChange={setCode} />
            </Field>
            {error && <p role="alert" className="text-red-800 font-semibold">{error}</p>}
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
              <Submit busy={busy}>Sign in</Submit>
              <button type="button" className="text-blue-700 font-semibold underline underline-offset-2" onClick={() => { setStep('email'); setCode(''); setError(''); }}>
                Use a different email or get a new code
              </button>
            </div>
          </form>
        </Card>
      )}
      <p className="text-sm text-slate-500">
        Not a client yet? <Link className="text-blue-700 underline" to="/templates/">Browse our website designs</Link>.
      </p>
    </div>
  );
}

function SiteCard({ s, admin, perMonth }) {
  const btn = 'inline-flex items-center justify-center px-5 py-3 rounded-xl font-bold';
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold text-slate-900 break-words">{s.business}</h2>
        <span className={`text-sm font-semibold px-3 py-1 rounded-full ${s.live ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-100 text-slate-700'}`}>{s.status}</span>
      </div>
      {admin && s.email && <p className="text-sm text-slate-500 break-all">{s.email}</p>}
      {(s.siteUrl || s.previewUrl) && (
        <a className="inline-flex items-center gap-1 text-blue-700 underline underline-offset-2 break-all" href={s.siteUrl || s.previewUrl} target="_blank" rel="noopener noreferrer">
          {s.siteUrl ? 'Open your website' : 'Open your preview'} <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      )}
      {s.updatesLeft !== undefined && (
        <p className="text-slate-600">Updates left this month: {s.updatesLeft} of {perMonth}.</p>
      )}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link to={s.changeUrl} className={`${btn} bg-blue-700 hover:bg-blue-800 text-white`}>Change my website</Link>
        {s.manageUrl && <Link to={s.manageUrl} className={`${btn} border border-slate-300 text-slate-900 hover:bg-slate-50`}>Manage my plan</Link>}
      </div>
    </section>
  );
}

export default function Dashboard() {
  const [me, setMe] = useState(null);

  useEffect(() => {
    api('/api/dashboard').then((r) => setMe(r.ok ? r : { signedIn: false, error: r.error }));
  }, []);

  const signOut = async () => {
    await post({ action: 'signout' });
    setMe({ signedIn: false });
  };

  if (!me) return <Shell title="Client sign-in"><p className="text-slate-600">Loading...</p></Shell>;
  if (!me.signedIn) return <Shell title="Client sign-in"><SignIn onDone={setMe} /></Shell>;

  return (
    <Shell title="Your dashboard">
      <div className="space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">{me.admin ? 'All client sites' : me.sites.length > 1 ? 'Your websites' : 'Your website'}</h1>
          <p className="text-slate-600 break-all">
            Signed in as {me.email}.{' '}
            <button type="button" onClick={signOut} className="text-blue-700 font-semibold underline underline-offset-2">Sign out</button>
          </p>
        </header>
        {me.sites.length === 0 ? (
          <Notice title="No websites yet">
            <p>We could not find a website for this email. Reply to any of our emails and we will sort it out.</p>
          </Notice>
        ) : (
          me.sites.map((s) => <SiteCard key={s.changeUrl} s={s} admin={me.admin} perMonth={me.updatesPerMonth} />)
        )}
        <p className="text-sm text-slate-500">Questions? Reply to any of our emails, or use our <Link className="text-blue-700 underline" to="/contact">contact page</Link>.</p>
      </div>
    </Shell>
  );
}
