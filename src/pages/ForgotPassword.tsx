import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { Button, Input } from '../components/ui';
import AuthShell from '../components/AuthShell';
import { getAuthErrorMessage } from '../lib/auth-errors';
import { requestPasswordResetEmail, type PasswordEmailDelivery } from '../lib/auth-actions';

interface SentState {
  email: string;
  delivery: PasswordEmailDelivery;
}

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<SentState | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const address = email.trim();
    setSubmitting(true);
    try {
      const delivery = await requestPasswordResetEmail(address);
      setSent({ email: address, delivery });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <AuthShell
        title="Check your email"
        description={`If an account exists for ${sent.email}, a password link is on its way.`}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-start gap-3 rounded-md border border-indigo-100 bg-indigo-50 p-4">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-slate-700">
              {sent.delivery === 'in-app'
                ? 'Open the link on this device to choose your new password here in the app.'
                : 'Open the link in the email, set your password on the secure page, then come back here to sign in.'}{' '}
              The link works once and expires shortly, so request a fresh one if it stops working.
            </p>
          </div>

          <p className="text-sm leading-relaxed text-slate-500">
            Nothing after a minute? Check your spam folder, or{' '}
            <button
              type="button"
              onClick={() => setSent(null)}
              className="font-medium text-indigo-600 underline-offset-4 hover:text-indigo-700 hover:underline"
            >
              try a different email address
            </button>
            .
          </p>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Reset or set up your password"
      description="Enter the work email you sign in with. We’ll send a secure link to choose a password — the same link sets your first password if you don’t have one yet."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-relaxed text-red-700">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium text-slate-700">
            Email address
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@classworldwide.com"
          />
        </div>

        <Button type="submit" className="mt-2 w-full" disabled={submitting}>
          {submitting ? 'Sending…' : 'Send password link'}
        </Button>
      </form>

      <div className="mt-6 border-t border-slate-200 pt-6">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to sign in
        </Link>
      </div>
    </AuthShell>
  );
}
