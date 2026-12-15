import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import { joinWaitlist } from '../lib/api';
import { cn } from './ui';

export function WaitlistForm({
  source,
  compact = false,
  label = 'Your email',
  cta = 'Join the list',
  note = 'Launch notes, new drops and the occasional useful template. No spam.',
}: {
  source: string;
  compact?: boolean;
  label?: string;
  cta?: string;
  note?: string;
}) {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!consent) {
      setState('error');
      setMessage('Please opt in before joining the list.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setState('error');
      setMessage('Enter a valid email address.');
      return;
    }
    setState('loading');
    try {
      const { already } = await joinWaitlist(value, source, consent);
      setState('done');
      setMessage(already ? 'You are already on the list — we will be in touch.' : 'You are on the list. Watch your inbox.');
      setEmail('');
    } catch {
      setState('error');
      setMessage('Could not save your email. Please try again.');
    }
  }

  return (
    <div className="w-full">
      <form onSubmit={onSubmit} className={cn('flex w-full flex-col gap-2 sm:flex-row', compact ? 'sm:flex-row' : '')}>
        <label className="sr-only" htmlFor={`email-${source}`}>
          {label}
        </label>
        <input
          id={`email-${source}`}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state !== 'idle') setState('idle');
          }}
          placeholder={label}
          className="h-12 min-w-0 flex-1 rounded-xl border border-white/15 bg-white/[0.04] px-4 text-sm text-bone placeholder:text-bone/30 focus:border-amber-400/60 focus:outline-none"
        />
        <button
          type="submit"
          disabled={state === 'loading'}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-amber-300 disabled:opacity-60"
        >
          {state === 'loading' ? <Loader2 size={15} className="animate-spin" /> : state === 'done' ? <Check size={15} /> : <ArrowRight size={15} />}
          {state === 'done' ? 'Saved' : cta}
        </button>
      </form>
      <label className="mt-2 flex items-start gap-2 text-[11px] leading-relaxed text-bone/40">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-amber-400" />
        I agree to store my email for occasional launch notes and product announcements from Tucci Cyber Nation.
      </label>
      <p aria-live="polite" className={cn('mt-2.5 text-[12px]', state === 'error' ? 'text-red-300' : state === 'done' ? 'text-lime-300' : 'text-bone/35')}>
        {state === 'idle' ? note : message}
      </p>
    </div>
  );
}
