/// <reference types="node" />
// @vitest-environment jsdom
import { webcrypto } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { consumeVerifier, prepareKakaoLogin } from './pkce'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  vi.stubGlobal('crypto', webcrypto)
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); localStorage.clear(); sessionStorage.clear() })

async function challenge() {
  const url = await prepareKakaoLogin()
  return url.searchParams.get('codeChallenge')!
}

async function digest(verifier: string) {
  return Buffer.from(await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))).toString('base64url')
}

describe('PKCE login recovery', () => {
  it('finds the verifier after a same-origin callback opens a different tab', async () => {
    const request = await challenge()
    sessionStorage.clear()
    const verifier = await consumeVerifier(request)
    expect(verifier).toBeTruthy()
    expect(await digest(verifier!)).toBe(request)
    expect(await consumeVerifier(request)).toBeNull()
  })

  it('matches separate login attempts when callbacks arrive out of order', async () => {
    const first = await challenge()
    const second = await challenge()
    expect(first).not.toBe(second)
    sessionStorage.clear()
    const secondVerifier = await consumeVerifier(second)
    const firstVerifier = await consumeVerifier(first)
    expect(await digest(secondVerifier!)).toBe(second)
    expect(await digest(firstVerifier!)).toBe(first)
  })

  it('refuses expired and unrelated attempts', async () => {
    const request = await challenge()
    expect(await consumeVerifier('x'.repeat(43))).toBeNull()
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 10 * 60_000 + 1)
    expect(await consumeVerifier(request)).toBeNull()
  })

  it('supports a callback from the previous server or previous web build', async () => {
    const request = await challenge()
    expect(await digest((await consumeVerifier(null))!)).toBe(request)
    const legacy = 'a'.repeat(43)
    sessionStorage.setItem('pickip.oauth.codeVerifier', legacy)
    expect(await consumeVerifier('x'.repeat(43))).toBeNull()
    expect(await consumeVerifier(await digest(legacy))).toBe(legacy)
  })
})
