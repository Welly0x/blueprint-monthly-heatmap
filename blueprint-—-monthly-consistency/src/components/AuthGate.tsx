import { useState, type FormEvent } from 'react';
import { Lock, Mail } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface AuthGateProps {
  onUseDemoMode: () => void;
}

type AuthMode = 'signin' | 'signup' | 'magic';

export function AuthGate({ onUseDemoMode }: AuthGateProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === 'magic') {
        const { error: magicError } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            emailRedirectTo: window.location.href,
          },
        });
        if (magicError) throw magicError;
        setMessage('Check your email for a sign-in link.');
      } else if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setMessage('Account created. Confirm your email to sign in.');
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-1">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <p className="text-[11px] text-neutral-300">
          Sign in to sync private records (protected by Row Level Security).
        </p>
        <div className="flex items-center gap-1 p-0.5 bg-[#080808] border border-neutral-800 rounded-[4px]">
          {(['signin', 'signup', 'magic'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setMode(tab);
                setError(null);
                setMessage(null);
              }}
              className={`px-2 py-0.5 text-[10px] font-medium rounded-[2px] transition-colors whitespace-nowrap cursor-pointer ${
                mode === tab ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              {tab === 'signin' ? 'Sign In' : tab === 'signup' ? 'Register' : 'Magic Link'}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2">
        <div className="flex-1 min-w-0">
          <label htmlFor="auth-email" className="block text-[10px] text-neutral-400 mb-1">
            Email
          </label>
          <div className="relative">
            <Mail className="w-3 h-3 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full bg-[#080808] border border-neutral-800 focus:border-neutral-400 rounded-[4px] pl-7 pr-2.5 py-1.5 text-[11px] text-white placeholder:text-neutral-600 focus:outline-none"
            />
          </div>
        </div>

        {mode !== 'magic' && (
          <div className="flex-1 min-w-0">
            <label htmlFor="auth-password" className="block text-[10px] text-neutral-400 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-3 h-3 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#080808] border border-neutral-800 focus:border-neutral-400 rounded-[4px] pl-7 pr-2.5 py-1.5 text-[11px] text-white placeholder:text-neutral-600 focus:outline-none"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="px-4 py-1.5 bg-white text-black hover:bg-neutral-200 disabled:opacity-50 text-[11px] font-semibold rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {loading
            ? 'Wait...'
            : mode === 'magic'
              ? 'Send Link'
              : mode === 'signup'
                ? 'Create Account'
                : 'Sign In'}
        </button>
      </form>

      {(error || message) && (
        <p
          role={error ? 'alert' : 'status'}
          className="mt-2 text-[10.5px] text-neutral-200 bg-neutral-900 border border-neutral-700 rounded-[4px] px-2.5 py-1"
        >
          {error ?? message}
        </p>
      )}

      <div className="mt-2.5 pt-2 border-t border-neutral-900 flex items-center justify-between text-[10.5px]">
        <span className="text-neutral-500">Preview locally without an account</span>
        <button
          type="button"
          onClick={onUseDemoMode}
          className="font-medium text-neutral-300 hover:text-white underline underline-offset-4 cursor-pointer"
        >
          Continue in Demo Mode
        </button>
      </div>
    </div>
  );
}
