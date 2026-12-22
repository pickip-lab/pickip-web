const LEGACY_VERIFIER_KEY = 'pickip.oauth.codeVerifier'
const PENDING_PREFIX = 'pickip.oauth.pending.'
const LATEST_CHALLENGE_KEY = 'pickip.oauth.latestChallenge'
const LOGIN_TTL_MS = 10 * 60_000
const CHALLENGE_PATTERN = /^[A-Za-z0-9_-]{43}$/

type PendingLogin = { verifier: string; expiresAt: number }

function base64Url(bytes: Uint8Array): string {
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function challengeFor(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return base64Url(new Uint8Array(digest))
}

function storage(kind: 'localStorage' | 'sessionStorage'): Storage | null {
  try { return window[kind] } catch { return null }
}

function read(store: Storage | null, key: string): string | null {
  try { return store?.getItem(key) ?? null } catch { return null }
}

function remove(store: Storage | null, key: string) {
  try { store?.removeItem(key) } catch { /* Storage can be disabled by the browser. */ }
}

function parsePending(raw: string | null): PendingLogin | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Partial<PendingLogin> | null
    if (!value || typeof value.verifier !== 'string' || !CHALLENGE_PATTERN.test(value.verifier)
      || typeof value.expiresAt !== 'number' || !Number.isFinite(value.expiresAt) || value.expiresAt <= Date.now()) return null
    return { verifier: value.verifier, expiresAt: value.expiresAt }
  } catch { return null }
}

function removeExpired(store: Storage) {
  for (let index = store.length - 1; index >= 0; index--) {
    const key = store.key(index)
    if (key?.startsWith(PENDING_PREFIX) && !parsePending(read(store, key))) remove(store, key)
  }
}

function savePending(challenge: string, verifier: string) {
  const key = PENDING_PREFIX + challenge
  const value = JSON.stringify({ verifier, expiresAt: Date.now() + LOGIN_TTL_MS })
  // Prefer origin-scoped storage so the callback can arrive in a different tab.
  for (const store of [storage('localStorage'), storage('sessionStorage')]) {
    if (!store) continue
    try {
      removeExpired(store)
      store.setItem(key, value)
      return
    } catch { /* Fall back to the current tab if shared storage is unavailable. */ }
  }
  throw new Error('로그인 요청을 저장할 수 없습니다.')
}

export async function prepareKakaoLogin(): Promise<URL> {
  const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)))
  const challenge = await challengeFor(verifier)
  savePending(challenge, verifier)
  const session = storage('sessionStorage')
  try { session?.setItem(LATEST_CHALLENGE_KEY, challenge) } catch { /* Older callback compatibility is best effort. */ }
  const redirect = new URL('/auth/callback', window.location.origin).toString()
  const authorize = new URL('/api/v1/auth/oauth/kakao/authorize', window.location.origin)
  authorize.searchParams.set('appRedirectUri', redirect)
  authorize.searchParams.set('codeChallenge', challenge)
  return authorize
}

export async function beginKakaoLogin() {
  window.location.assign(await prepareKakaoLogin())
}

export async function consumeVerifier(callbackChallenge: string | null): Promise<string | null> {
  const session = storage('sessionStorage')
  const challenge = callbackChallenge ?? read(session, LATEST_CHALLENGE_KEY)
  if (challenge && CHALLENGE_PATTERN.test(challenge)) {
    const key = PENDING_PREFIX + challenge
    for (const store of [storage('localStorage'), session]) {
      const pending = parsePending(read(store, key))
      remove(store, key)
      if (pending) {
        if (read(session, LATEST_CHALLENGE_KEY) === challenge) remove(session, LATEST_CHALLENGE_KEY)
        return pending.verifier
      }
    }
  }

  // Support login requests started in tabs running the previous web version.
  const legacy = read(session, LEGACY_VERIFIER_KEY)
  if (!legacy || !CHALLENGE_PATTERN.test(legacy)) return null
  if (callbackChallenge && await challengeFor(legacy) !== callbackChallenge) return null
  remove(session, LEGACY_VERIFIER_KEY)
  return legacy
}
