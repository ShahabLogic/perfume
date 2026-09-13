'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(username, password);
      router.push('/');
    } catch {
      setError('Incorrect username or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm px-6 py-20">
      <h1 className="font-display text-3xl mb-8">Sign in</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm text-ink/60 mb-1">Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border border-ink/20 px-4 py-2 focus-ring"
            required
          />
        </div>
        <div>
          <label className="block text-sm text-ink/60 mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-ink/20 px-4 py-2 focus-ring"
            required
          />
        </div>
        {error && <p className="text-wine text-sm">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brass text-ink px-7 py-3 hover:bg-brass-light transition-colors focus-ring disabled:opacity-60"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="text-sm text-ink/60 mt-6">
        New here?{' '}
        <Link href="/register" className="underline underline-offset-4 hover:text-brass">
          Create an account
        </Link>
      </p>
    </div>
  );
}
