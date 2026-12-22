/// <reference types="node" />
// @vitest-environment jsdom
import { webcrypto } from 'node:crypto'
import { StrictMode } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router'
import { App } from '../../app/App'
import { queryClient } from '../../app/queryClient'
import { prepareKakaoLogin } from '../../features/auth/model/pkce'
import { authSession } from '../../shared/api/authSession'

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  queryClient.clear()
  authSession.clearAfterUnauthorized()
  vi.stubGlobal('crypto', webcrypto)
})
afterEach(() => { cleanup(); queryClient.clear(); vi.unstubAllGlobals(); localStorage.clear(); sessionStorage.clear() })

function show() {
  render(<StrictMode><QueryClientProvider client={queryClient}><BrowserRouter><App /></BrowserRouter></QueryClientProvider></StrictMode>)
}

it('exchanges a new-tab signup callback once and takes the new user to the first setup step', async () => {
  const challenge = (await prepareKakaoLogin()).searchParams.get('codeChallenge')!
  sessionStorage.clear()
  window.history.replaceState(null, '', `/auth/callback?code=first-login-code&codeChallenge=${challenge}`)
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === '/api/v1/auth/web/exchange') {
      const body = JSON.parse(String(init?.body))
      const actual = Buffer.from(await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(body.codeVerifier))).toString('base64url')
      expect(body.code).toBe('first-login-code')
      expect(actual).toBe(challenge)
      return Response.json({ accessToken: 'new-access', tokenType: 'Bearer' })
    }
    if (url === '/api/v1/platform-connections') return Response.json([])
    if (url.startsWith('/api/v1/messages?')) return Response.json({ items: [], nextCursor: null })
    throw new Error(`Unexpected request: ${url}`)
  })
  vi.stubGlobal('fetch', fetchMock)
  show()
  expect(await screen.findByRole('link', { name: /플랫폼 연결하기/ })).toBeTruthy()
  expect(window.location.pathname).toBe('/welcome')
  expect(window.location.search).toBe('')
  expect(fetchMock.mock.calls.filter(([url]) => url === '/api/v1/auth/web/exchange')).toHaveLength(1)
})

it('offers a fresh login when the callback has no matching request', async () => {
  window.history.replaceState(null, '', `/auth/callback?code=unmatched&codeChallenge=${'x'.repeat(43)}`)
  const fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  show()
  expect((await screen.findByRole('alert')).textContent).toContain('로그인 요청을 찾을 수 없어요')
  expect(screen.getByRole('button', { name: '로그인으로 돌아가기' })).toBeTruthy()
  expect(fetchMock).not.toHaveBeenCalled()
})
