/**
 * Root index page redirecting to the admin dashboard.
 * TODO: Redirect based on authentication state in Phase 2.
 */
import { redirect } from 'next/navigation';

export default function HomePage() {
  redirect('/dashboard');
}

