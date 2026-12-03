/**
 * Admin split-screen login page matching the Operations Console design.
 * Uses Zod validation (adminLoginSchema) and cookie-backed auth via useAdminAuth.
 */
'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import { adminLoginSchema } from '@booking-platform/validation';
import appLogo from '@/Assets/Icon.jpg';
import { useAdminAuth } from '@/hooks';

const HIGHLIGHTS = [
  'Review KYC documents and onboard Bengaluru & Hyderabad studios in minutes.',
  'Control subscription plans, trial windows, and regional pincode rollouts.',
  'Monitor daily appointment throughput and customer review quality.',
];

export default function LoginPage() {
  const { login, error, isLoading } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setForgotNotice(false);

    const parsed = adminLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Invalid credentials');
      return;
    }

    await login(parsed.data.email, parsed.data.password);
  };

  const displayError = validationError ?? error;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left panel: centered login card */}
      <main className="flex items-center justify-center bg-[#F7F8F9] px-6 py-12">
        <div className="w-full max-w-[420px] rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
          {/* Brand header */}
          <div className="mb-6 flex items-center gap-3">
            <Image
              src={appLogo}
              alt="Quick Appointment Admin logo"
              width={38}
              height={38}
              className="rounded-lg object-cover"
            />
            <div>
              <div className="text-sm font-semibold text-gray-900">Quick Appointment</div>
              <div className="text-xs text-gray-500">Admin Console</div>
            </div>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Sign in to console</h1>
          <p className="mt-1.5 text-sm text-gray-500">
            Enter your operations credentials to manage vendors, approvals, and cities.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-gray-700">
                Work email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ops.lead@partnerops.in"
                required
                className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#127947] focus:outline-none focus:ring-2 focus:ring-[#127947]/20"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#127947] focus:outline-none focus:ring-2 focus:ring-[#127947]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.58 10.58a2 2 0 102.83 2.83M9.88 5.09A9.77 9.77 0 0112 4.5c4.5 0 8.27 2.94 9.54 7a9.77 9.77 0 01-1.56 3.04M6.61 6.61A9.8 9.8 0 002.46 11.5c1.27 4.06 5.04 7 9.54 7 1.62 0 3.15-.39 4.5-1.08" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.46 12C3.73 7.94 7.5 5 12 5s8.27 2.94 9.54 7c-1.27 4.06-5.04 7-9.54 7s-8.27-2.94-9.54-7z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-600">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 accent-[#127947]"
                />
                Keep me signed in
              </label>

              <button
                type="button"
                onClick={() => setForgotNotice(true)}
                className="text-xs font-medium text-[#127947] hover:underline"
              >
                Forgot password?
              </button>
            </div>

            {forgotNotice ? (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                Contact your Super Admin to reset console credentials.
              </p>
            ) : null}

            {displayError ? (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{displayError}</p>
            ) : null}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-[#127947] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0f663c] focus:outline-none focus:ring-2 focus:ring-[#127947] focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4 text-xs">
            <span className="text-gray-400">Protected by httpOnly Cookies · IST Audit</span>
            <span className="font-medium text-[#127947]">v1.0</span>
          </div>
        </div>
      </main>

      {/* Right panel: operations hero */}
      <aside className="hidden flex-col justify-between bg-[#127947] p-12 text-white lg:flex">
        <div>
          <span className="inline-flex rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium text-white">
            Operations Platform
          </span>
        </div>

        <div className="max-w-lg">
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-white">
            Manage city supply, partner approvals, and live bookings in one place.
          </h2>

          <ul className="mt-8 space-y-4">
            {HIGHLIGHTS.map((text) => (
              <li key={text} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span className="text-sm leading-relaxed text-white/90">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="text-xs text-white/75">
          Quick Appointment Admin · Internal Operations Only
        </div>
      </aside>
    </div>
  );
}
