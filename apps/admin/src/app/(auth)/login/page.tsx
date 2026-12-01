/**
 * Admin login page with Zod form validation and cookie-backed authentication.
 */
'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import { adminLoginSchema } from '@booking-platform/validation';
import appLogo from '@/Assets/Icon.jpg';
import { useAdminAuth } from '@/hooks';

export default function LoginPage() {
  const { login, error, isLoading } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const parsed = adminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Invalid input');
      return;
    }

    await login(parsed.data.email, parsed.data.password);
  };

  const displayError = validationError ?? error;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-sm rounded-lg border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-3">
          <Image
            src={appLogo}
            alt="Quick Appointment logo"
            width={40}
            height={40}
            className="rounded-lg object-cover"
          />
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Admin Login</h1>
            <p className="text-xs text-gray-500">Quick Appointment Platform</p>
          </div>
        </div>
        <p className="mt-1 text-sm text-gray-500">Sign in with your administrator credentials.</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              placeholder="admin@example.com"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none"
              placeholder="Minimum 12 characters"
              required
            />
          </div>

          {displayError ? (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{displayError}</p>
          ) : null}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </main>
  );
}
