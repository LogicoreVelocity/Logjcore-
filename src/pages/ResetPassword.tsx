import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { confirmPasswordReset, signOut, verifyPasswordResetCode } from 'firebase/auth';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { auth } from '../firebase/config';
import { Button } from '../components/ui';
import AuthShell from '../components/AuthShell';
import PasswordField from '../components/PasswordField';
import PasswordRequirements from '../components/PasswordRequirements';
import { getAuthErrorMessage, getFirebaseErrorCode } from '../lib/auth-errors';
import { isPasswordValid } from '../lib/password';

type Stage =
  | { name: 'verifying' }
  | { name: 'ready'; email: string }
  | { name: 'invalid'; message: string }
  | { name: 'success' };

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const oobCode = params.get('oobCode');
  const mode = params.get('mode');

  const [stage, setStage] = useState<Stage>({ name: 'verifying' });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    if (!oobCode || (mode && mode !== 'resetPassword')) {
      setStage({
        name: 'invalid',
        message: 'This page needs a password link from your email. Request a new one to continue.',
      });
      return;
    }

    verifyPasswordResetCode(auth, oobCode)
      .then((email) => {
        if (!cancelled) setStage({ name: 'ready', email });
      })
      .catch((err) => {
        if (!cancelled) setStage({ name: 'invalid', message: getAuthErrorMessage(err) });
      });

    return () => {
      cancelled = true;
    };
  }, [oobCode, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isPasswordValid(password)) {
      setError('Choose a password with at least 8 characters, including a letter and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('The two passwords don’t match. Re-enter them to continue.');
      return;
    }
    if (!oobCode) return;

    setSubmitting(true);
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setStage({ name: 'success' });
    } catch (err) {
      const code = getFirebaseErrorCode(err);
      if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
        setStage({ name: 'invalid', message: getAuthErrorMessage(err) });
      } else {
        setError(getAuthErrorMessage(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinue = useCallback(async () => {
    if (auth.currentUser) {
      await signOut(auth);
    }
    navigate('/login', { replace: true });
  }, [navigate]);

  if (stage.name === 'verifying') {
    return (
      <AuthShell title="Checking your link" description="One moment while we verify this password link.">
        <div className="flex items-center gap-3 text-sm text-slate-500" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Verifying link…
        </div>
      </AuthShell>
    );
  }

  if (stage.name === 'invalid') {
    return (
      <AuthShell title="This link can’t be used" description={stage.message}>
        <div className="flex flex-col gap-3">
          <Button type="button" className="w-full" onClick={() => navigate('/forgot-password')}>
            Request a new link
          </Button>
          <Link
            to="/login"
            className="text-center text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Back to sign in
          </Link>
        </div>
      </AuthShell>
    );
  }

  if (stage.name === 'success') {
    return (
      <AuthShell title="Password updated" description="Your password has been changed. Sign in with your new password to continue.">
        <div className="flex flex-col gap-6">
          <div className="flex items-start gap-3 rounded-md border border-emerald-200 bg-emerald-50 p-4">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-emerald-900" role="status">
              You can now use your new password on any device.
            </p>
          </div>
          <Button type="button" className="w-full" onClick={handleContinue}>
            Continue to sign in
          </Button>
        </div>
      </AuthShell>
    );
  }

  const passwordValid = isPasswordValid(password);
  const mismatch = confirmPassword.length > 0 && password !== confirmPassword;

  return (
    <AuthShell
      title="Choose a new password"
      description={
        <>
          Setting the password for <span className="font-medium text-slate-700">{stage.email}</span>.
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {error && (
          <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-relaxed text-red-700">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-2">
          <PasswordField
            id="new-password"
            name="new-password"
            label="New password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            invalid={password.length > 0 && !passwordValid}
          />
          <PasswordRequirements password={password} />
        </div>

        <PasswordField
          id="confirm-password"
          name="confirm-password"
          label="Re-enter new password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          invalid={mismatch}
        />
        {mismatch && (
          <p className="-mt-2 text-xs leading-relaxed text-red-600" role="alert">
            The two passwords don’t match yet.
          </p>
        )}

        <Button type="submit" className="mt-2 w-full" disabled={submitting}>
          {submitting ? 'Saving password…' : 'Save new password'}
        </Button>
      </form>
    </AuthShell>
  );
}
