import { useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import type { Product } from '../data/products';
import { requestDownload } from '../lib/api';
import { isDemoMode } from '../lib/supabase';

/**
 * Free products are openly downloadable; paid products require a purchase.
 */
export function DownloadButton({
  product,
  unlocked,
  className = '',
}: {
  product: Product;
  unlocked: boolean;
  className?: string;
}) {
  const [state, setState] = useState<'idle' | 'working' | 'error' | 'done'>('idle');
  const [message, setMessage] = useState('');

  async function download() {
    setState('working');
    setMessage('');
    try {
      const url = await requestDownload(product);
      const a = document.createElement('a');
      a.href = url;
      a.rel = 'noopener';
      a.target = '_blank';
      a.download = '';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setState('done');
      setMessage(isDemoMode ? 'Preview file opened. Real downloads are signed and expire in 60 seconds.' : 'Your download link opened. It expires in 60 seconds.');
    } catch (err) {
      setState('error');
      setMessage(err instanceof Error ? err.message : 'Download failed. Please try again.');
    }
  }

  if (!unlocked) {
    return (
      <div className={`rounded-xl border border-white/12 bg-white/[0.03] p-4 ${className}`}>
        <p className="flex items-center gap-2 text-sm text-bone/60">
          <Lock size={15} className="text-amber-300" /> Purchase required
        </p>
        <p className="mt-1.5 text-[12px] text-bone/40">Sign in with the email used at checkout to unlock this file.</p>
      </div>
    );
  }

  return (
    <div className={`rounded-xl border border-white/12 bg-white/[0.03] p-4 ${className}`}>
      <p className="text-[12px] font-semibold text-bone/70">{product.free ? 'Free download' : 'Your download'}</p>
      <p className="mt-1 text-[11px] leading-relaxed text-bone/40">
        {product.free
          ? 'No account or email is required. Join the list separately if you want launch notes.'
          : 'Opens a private link for this account. It expires after 60 seconds.'}
      </p>
      <button
        type="button"
        onClick={download}
        disabled={state === 'working'}
        className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink hover:bg-cyan-300 disabled:opacity-60"
      >
        {state === 'working' ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
        Download {product.fileLabel.split('·')[0].trim()}
      </button>
      {message && <p className={`mt-2 text-[11px] ${state === 'error' ? 'text-red-300' : 'text-bone/45'}`}>{message}</p>}
    </div>
  );
}
