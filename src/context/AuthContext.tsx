import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getAccount, signOut as apiSignOut, type Account } from '../lib/api';
import { supabase, isDemoMode } from '../lib/supabase';

type AuthValue = {
  account: Account | null;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  demo: boolean;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setAccount(await getAccount());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    if (isDemoMode || !supabase) return;
    const { data } = supabase.auth.onAuthStateChange(() => {
      refresh();
    });
    return () => data.subscription.unsubscribe();
  }, [refresh]);

  const signOut = useCallback(async () => {
    await apiSignOut();
    setAccount(null);
  }, []);

  const value = useMemo(
    () => ({ account, loading, refresh, signOut, demo: isDemoMode }),
    [account, loading, refresh, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
