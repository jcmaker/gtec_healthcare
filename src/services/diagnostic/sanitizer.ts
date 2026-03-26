/**
 * Input sanitizer for XSS prevention.
 * Used in DiagnosticEngine.submitAnswer() and ChatScreen message handler.
 */

const HTML_TAG_RE = /<[^>]*>/g;
const SPECIAL_CHARS: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
};
const SPECIAL_RE = /[&<>"']/g;

const MAX_LENGTH = 500;

export function sanitize(input: string): string {
  // Strip HTML tags
  let clean = input.replace(HTML_TAG_RE, '');
  // Escape special characters
  clean = clean.replace(SPECIAL_RE, ch => SPECIAL_CHARS[ch] ?? ch);
  // Enforce length limit
  if (clean.length > MAX_LENGTH) {
    clean = clean.slice(0, MAX_LENGTH);
  }
  return clean.trim();
}
