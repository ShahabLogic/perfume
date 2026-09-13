'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const initialForm = {
  username: '',
  email: '',
  password: '',
  password2: '',
  first_name: '',
  last_name: '',
};

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await register(form);
      router.push('/');
    } catch (err: any) {
      const data = err?.response?.data;
      const firstError = data ? Object.values(data)[0] : null;
      setError(Array.isArray(firstError) ? firstError[0] : 'Could not create your account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm px-6 py-20">
      <h1 className="font-display text-3xl mb-8">Create an account</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="First name" name="first_name" value={form.first_name} onChange={handleChange} />
          <Field label="Last name" name="last_name" value={form.last_name} onChange={handleChange} />
        </div>
        <Field label="Username" name="username" value={form.username} onChange={handleChange} required />
        <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
        <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} required />
        <Field label="Confirm password" name="password2" type="password" value={form.password2} onChange={handleChange} required />

        {error && <p className="text-wine text-sm">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-brass text-ink px-7 py-3 hover:bg-brass-light transition-colors focus-ring disabled:opacity-60"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="text-sm text-ink/60 mt-6">
        Already have an account?{' '}
        <Link href="/login" className="underline underline-offset-4 hover:text-brass">
          Sign in
        </Link>
      </p>
    </div>
  );
}

function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <div>
      <label className="block text-sm text-ink/60 mb-1">{label}</label>
      <input {...props} className="w-full border border-ink/20 px-4 py-2 focus-ring" />
    </div>
  );
}
