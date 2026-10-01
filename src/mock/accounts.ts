// Mock accounts for A3 Log in, A4 Forgot password and A5 Wrong sign-in method. Test values only.
export type Account = {
  email: string
  /** How the account signs in (A5: email and password on a Google account is refused). */
  method: 'google' | 'email'
  /** Only for email accounts. A4 can change it for this session. */
  password?: string
  tier: 'starter' | 'creator'
  name: string
}

export const ACCOUNTS: Account[] = [
  { email: 'nazar@example.com', method: 'google', tier: 'creator', name: 'Nazar M.' },
  { email: 'starter@example.test', method: 'email', password: 'snap-test-1', tier: 'starter', name: 'Nazar M.' },
  { email: 'creator@example.test', method: 'email', password: 'snap-test-2', tier: 'creator', name: 'Nazar M.' },
]

const KEY = 'snap-proto-passwords'

/** A4: passwords set in this session win over the mock ones. */
function overrides(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function setPassword(email: string, password: string) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...overrides(), [email.toLowerCase()]: password }))
  } catch {
    /* storage unavailable: the new password lasts this page view only */
  }
}

export const accountFor = (email: string) => ACCOUNTS.find((a) => a.email === email.trim().toLowerCase())
export const passwordFor = (a: Account) => overrides()[a.email] ?? a.password
