const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'That email and password combination isn’t right. Check both and try again.',
  'auth/invalid-login-credentials': 'That email and password combination isn’t right. Check both and try again.',
  'auth/wrong-password': 'That email and password combination isn’t right. Check both and try again.',
  'auth/user-not-found': 'That email and password combination isn’t right. Check both and try again.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/missing-email': 'Enter the email address you use to sign in.',
  'auth/missing-password': 'Enter your password to continue.',
  'auth/user-disabled': 'This account has been disabled. Contact your administrator.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/weak-password': 'Choose a stronger password: at least 8 characters with a letter and a number.',
  'auth/password-does-not-meet-requirements': 'Choose a stronger password: at least 8 characters with a letter and a number.',
  'auth/expired-action-code': 'This link has expired. Request a new one to continue.',
  'auth/invalid-action-code': 'This link is no longer valid. It may have been used already. Request a new one.',
  'auth/requires-recent-login': 'For your security, confirm your current password before making this change.',
};

export function getFirebaseErrorCode(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    return String((error as { code: unknown }).code);
  }
  return '';
}

export function getAuthErrorMessage(error: unknown): string {
  const code = getFirebaseErrorCode(error);
  return AUTH_ERROR_MESSAGES[code] ?? 'Something went wrong. Please try again.';
}
