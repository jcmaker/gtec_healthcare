/**
 * GuestSessionManager — In-memory session for non-members.
 * No AsyncStorage. Session is lost when app closes.
 */
import * as Crypto from 'expo-crypto';

let guestSessionId: string | null = null;

export function getGuestSessionId(): string {
  if (!guestSessionId) {
    guestSessionId = Crypto.randomUUID();
  }
  return guestSessionId;
}

export function clearGuestSession(): void {
  guestSessionId = null;
}
