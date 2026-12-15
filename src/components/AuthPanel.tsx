import { useState, type FormEvent } from 'react';
import { Loader2, Mail, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sendMagicLink } from '../lib/api';

export function AuthPanel() {
  const { account, loading, refresh, signOut, demo } = useAuth();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setState('error');
      setMessage('Enter a valid email address.');
      return;
    }
    setState('sending');
    try {
      await sendMagicLink(email.trim());
      await refresh();
      setState('sent');
      setMessage(demo ? 'Preview sign-in complete. This session stays on this device only.' : 'Check your inbox for a sign-in link.');
    } catch {
      setState('error');
      setMessage('Could not send the link. Please try again.');
    }
  }

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.02]">
        <Loader2 className="animate-spin text-amber-300" size={20} />
      </div>
    );
  }

  if (account) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
        <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-bone/35">Signed in</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-lime-400/30 bg-lime-400/10 text-lime-300">
              <ShieldCheck size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-bone">{account.email}</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-bone/35">
                {demo ? 'Preview session · local only' : 'Account verified'}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="inline-flex items-center gap-2 rounded-lg border border-white/12 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-bone/60 hover:border-white/25 hover:text-bone"
          >
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
      <div className="flex items-center gap-2 text-amber-300">
        <Mail size={16} />
        <p className="font-mono text-[9px] uppercase tracking-[0.24em]">Email sign-in</p>
      </div>
      <h2 className="mt-3 font-display text-xl font-bold tracking-tight text-bone">Open your library</h2>
      <p className="mt-2 text-sm leading-relaxed text-bone/50">
        {demo
          ? 'This preview runs without a backend. Entering an email creates a local, device-only session so you can review the account flow.'
          : 'We send a one-time sign-in link. No password to remember, nothing to leak.'}
      </p>
      <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state !== 'idle') setState('idle');
          }}
          placeholder="you@example.com"
          className="h-11 flex-1 rounded-xl border border-white/15 bg-ink/60 px-4 text-sm text-bone placeholder:text-bone/25 focus:border-amber-400/60 focus:outline-none"
        />
        <button
          type="submit"
          disabled={state === 'sending'}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-bone px-4 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink hover:bg-white disabled:opacity-60"
        >
          {state === 'sending' && <Loader2 size={14} className="animate-spin" />}
          {demo ? 'Preview sign in' : 'Email me a link'}
        </button>
      </form>
      <p aria-live="polite" className={`mt-2.5 text-[12px] ${state === 'error' ? 'text-red-300' : state === 'sent' ? 'text-lime-300' : 'text-bone/30'}`}>
        {state === 'idle' ? 'One email, no password. You can sign out any time.' : message}
      </p>
    </div>
  );
}
