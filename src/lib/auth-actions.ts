import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase/config';
import { getFirebaseErrorCode } from './auth-errors';

export const RESET_PASSWORD_PATH = '/reset-password';

export type PasswordEmailDelivery = 'in-app' | 'hosted';

/**
 * Sends a Firebase password email that covers both a forgotten password and a
 * first-time password setup: an account created by an administrator without a
 * password can use the same one-time link to choose its first password.
 *
 * The in-app reset screen is preferred so the flow stays inside the product,
 * but Firebase only accepts continue URLs on allowlisted domains. When this
 * origin is not allowlisted yet, fall back to Firebase's hosted reset page,
 * which updates the same credential.
 */
export async function requestPasswordResetEmail(email: string): Promise<PasswordEmailDelivery> {
  const address = email.trim();
  const continueUrl = `${window.location.origin}${RESET_PASSWORD_PATH}`;

  try {
    await sendPasswordResetEmail(auth, address, {
      url: continueUrl,
      handleCodeInApp: true,
    });
    return 'in-app';
  } catch (error) {
    const code = getFirebaseErrorCode(error);
    if (code !== 'auth/unauthorized-continue-uri' && code !== 'auth/invalid-continue-uri') {
      throw error;
    }
    await sendPasswordResetEmail(auth, address);
    return 'hosted';
  }
}
