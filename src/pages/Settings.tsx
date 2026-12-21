import React, { useState } from 'react';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { CheckCircle2 } from 'lucide-react';
import { auth } from '../firebase/config';
import { useAuth } from '../hooks/use-auth';
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from '../components/ui';
import PasswordField from '../components/PasswordField';
import PasswordRequirements from '../components/PasswordRequirements';
import { getAuthErrorMessage, getFirebaseErrorCode } from '../lib/auth-errors';
import { isPasswordValid } from '../lib/password';
import { requestPasswordResetEmail } from '../lib/auth-actions';
import { cn } from '../lib/utils';

type Banner = { tone: 'success' | 'error'; message: string } | null;

function Feedback({ tone, message }: { tone: 'success' | 'error'; message: string }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2 rounded-md border px-3 py-2.5 text-sm leading-relaxed',
        tone === 'success'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-700',
      )}
    >
      {tone === 'success' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
      <span>{message}</span>
    </div>
  );
}

export default function Settings() {
  const { user, profile } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changing, setChanging] = useState(false);
  const [changeError, setChangeError] = useState('');
  const [changeNotice, setChangeNotice] = useState('');

  const [linkSending, setLinkSending] = useState(false);
  const [linkBanner, setLinkBanner] = useState<Banner>(null);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteSending, setInviteSending] = useState(false);
  const [inviteBanner, setInviteBanner] = useState<Banner>(null);

  if (!user) return null;

  const hasPassword = user.providerData.some((provider) => provider.providerId === 'password');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangeError('');
    setChangeNotice('');

    if (!currentPassword) {
      setChangeError('Enter your current password first.');
      return;
    }
    if (!isPasswordValid(newPassword)) {
      setChangeError('Choose a password with at least 8 characters, including a letter and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setChangeError('The new passwords don’t match. Re-enter them to continue.');
      return;
    }
    if (newPassword === currentPassword) {
      setChangeError('Choose a new password that is different from your current one.');
      return;
    }

    setChanging(true);
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email ?? '', currentPassword));
      await updatePassword(user, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setChangeNotice('Your password has been updated. Use it the next time you sign in.');
    } catch (err) {
      const code = getFirebaseErrorCode(err);
      if (code === 'auth/wrong-password' || code === 'auth/invalid-credential' || code === 'auth/invalid-login-credentials') {
        setChangeError('Your current password is incorrect.');
      } else {
        setChangeError(getAuthErrorMessage(err));
      }
    } finally {
      setChanging(false);
    }
  };

  const handleSendLink = async () => {
    if (!user.email) return;
    setLinkSending(true);
    setLinkBanner(null);
    try {
      const delivery = await requestPasswordResetEmail(user.email);
      setLinkBanner({
        tone: 'success',
        message:
          delivery === 'in-app'
            ? `We sent a password link to ${user.email}. Open it on this device to choose a password.`
            : `We sent a password link to ${user.email}. Follow the steps in the email, then sign in with your new password.`,
      });
    } catch (err) {
      setLinkBanner({ tone: 'error', message: getAuthErrorMessage(err) });
    } finally {
      setLinkSending(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const address = inviteEmail.trim();
    if (!address) return;
    setInviteSending(true);
    setInviteBanner(null);
    try {
      const delivery = await requestPasswordResetEmail(address);
      setInviteBanner({
        tone: 'success',
        message:
          delivery === 'in-app'
            ? `If ${address} has an account, a one-time setup link is on its way.`
            : `If ${address} has an account, a one-time setup link is on its way. They’ll set the password on the secure page in the email.`,
      });
      setInviteEmail('');
    } catch (err) {
      if (getFirebaseErrorCode(err) === 'auth/user-not-found') {
        setInviteBanner({
          tone: 'error',
          message: `There’s no account for ${address} yet. Create the user in Firebase Authentication first, then send the setup link.`,
        });
      } else {
        setInviteBanner({ tone: 'error', message: getAuthErrorMessage(err) });
      }
    } finally {
      setInviteSending(false);
    }
  };

  const mismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm leading-relaxed text-slate-500">
          Manage your sign-in details and help team members set their passwords.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Email</dt>
              <dd className="break-all text-sm text-slate-900">{user.email}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Role</dt>
              <dd className="text-sm capitalize text-slate-900">{profile?.role ?? '—'}</dd>
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Sign-in method</dt>
              <dd className="text-sm text-slate-900">
                {hasPassword ? 'Email and password' : 'Email link — no password set yet'}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{hasPassword ? 'Change password' : 'Set up your password'}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          {hasPassword ? (
            <form onSubmit={handleChangePassword} className="flex flex-col gap-4" noValidate>
              {changeError && <Feedback tone="error" message={changeError} />}
              {changeNotice && <Feedback tone="success" message={changeNotice} />}

              <PasswordField
                id="current-password"
                name="current-password"
                label="Current password"
                autoComplete="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />

              <div className="flex flex-col gap-2">
                <PasswordField
                  id="new-password"
                  name="new-password"
                  label="New password"
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  invalid={newPassword.length > 0 && !isPasswordValid(newPassword)}
                />
                <PasswordRequirements password={newPassword} />
              </div>

              <div className="flex flex-col gap-2">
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
                  <p className="text-xs leading-relaxed text-red-600" role="alert">
                    The new passwords don’t match yet.
                  </p>
                )}
              </div>

              <div>
                <Button type="submit" disabled={changing}>
                  {changing ? 'Updating password…' : 'Update password'}
                </Button>
              </div>
            </form>
          ) : (
            <p className="text-sm leading-relaxed text-slate-600">
              This account currently signs in with an email link and doesn’t have a password. Send yourself a
              setup link to choose one — after that you can sign in with just your email and password.
            </p>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-200 pt-5">
            {linkBanner && <Feedback tone={linkBanner.tone} message={linkBanner.message} />}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-md text-sm leading-relaxed text-slate-500">
                {hasPassword
                  ? 'Prefer email? We can send you a one-time link to reset your password instead.'
                  : 'We’ll email you a secure one-time link to choose your password.'}
              </p>
              <Button type="button" variant="outline" onClick={handleSendLink} disabled={linkSending || !user.email}>
                {linkSending ? 'Sending…' : hasPassword ? 'Email me a reset link' : 'Send setup link'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {profile?.role === 'admin' && (
        <Card>
          <CardHeader>
            <CardTitle>Team member password setup</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-slate-600">
              Send a team member a one-time link so they can choose a new password, or their first one. The link
              only works for an account that already exists in Firebase Authentication.
            </p>

            <form onSubmit={handleInvite} className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex flex-1 flex-col gap-1.5">
                <label htmlFor="invite-email" className="text-sm font-medium text-slate-700">
                  Work email
                </label>
                <Input
                  id="invite-email"
                  name="invite-email"
                  type="email"
                  required
                  autoComplete="off"
                  placeholder="teammate@classworldwide.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={inviteSending}>
                {inviteSending ? 'Sending…' : 'Send setup link'}
              </Button>
            </form>

            {inviteBanner && <Feedback tone={inviteBanner.tone} message={inviteBanner.message} />}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
