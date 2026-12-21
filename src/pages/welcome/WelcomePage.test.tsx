// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router'
import { listConnections, type Connection } from '../../features/connections/api/connections'
import { listRules } from '../../features/rules/api/rules'
import { listMessages, type MessagePage } from '../../features/messages/api/messages'
import { WelcomePage } from './WelcomePage'

vi.mock('../../features/connections/api/connections', async (original) => ({ ...await original<typeof import('../../features/connections/api/connections')>(), listConnections: vi.fn() }))
vi.mock('../../features/rules/api/rules', async (original) => ({ ...await original<typeof import('../../features/rules/api/rules')>(), listRules: vi.fn() }))
vi.mock('../../features/messages/api/messages', () => ({ listMessages: vi.fn() }))
const connection: Connection = { id: 10, provider: 'SLACK', workspaceId: 'T1', workspaceName: '테스트 공간', status: 'CONNECTED', connectedAt: '2026-12-21', disconnectedAt: null, errorCode: null, errorAt: null }
const rule = { id: 1, emoji: 'pushpin', category: 'BOOKMARK' as const, createdAt: '', updatedAt: '' }
const clients: QueryClient[] = []
function show(path = '/welcome', cachedInbox = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } })
  clients.push(client)
  if (cachedInbox) client.setQueryData(['messages', 'ALL', 'ALL'], { pages: [{ items: [], nextCursor: null }], pageParams: [''] })
  render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[path]}><Routes><Route path="/welcome" element={<WelcomePage />} /><Route path="/inbox" element={<h1>보관함 도착</h1>} /></Routes></MemoryRouter></QueryClientProvider>)
  return client
}
beforeEach(() => {
  vi.mocked(listConnections).mockResolvedValue([])
  vi.mocked(listRules).mockResolvedValue([])
  vi.mocked(listMessages).mockResolvedValue({ items: [], nextCursor: null })
})
afterEach(() => { cleanup(); clients.splice(0).forEach((client) => client.clear()); vi.resetAllMocks() })

it('starts with connection setup and never requests rules without a connected space', async () => {
  vi.mocked(listConnections).mockResolvedValue([{ ...connection, status: 'DISCONNECTED' }])
  show()
  expect(await screen.findByRole('link', { name: /플랫폼 연결하기/ })).toBeTruthy()
  expect(screen.getByRole('progressbar').getAttribute('value')).toBe('0')
  expect(listRules).not.toHaveBeenCalled()
  expect(screen.queryByRole('link', { name: /수집 규칙 설정하기/ })).toBeNull()
})

it('resumes at the missing rule using the server connection', async () => {
  vi.mocked(listConnections).mockResolvedValue([connection])
  show()
  expect((await screen.findByRole('link', { name: /수집 규칙 설정하기/ })).getAttribute('href')).toBe('/rules?connectionId=10')
  expect(screen.getByRole('progressbar').getAttribute('value')).toBe('1')
})

it('uses the real rule for channel instructions and completes only when a message arrives', async () => {
  vi.mocked(listConnections).mockResolvedValue([connection])
  vi.mocked(listRules).mockResolvedValue([rule])
  show()
  const refresh = await screen.findByRole('button', { name: '반응했어요 · 저장 확인하기' })
  expect(screen.getByText('/invite @PICKIP')).toBeTruthy()
  expect(screen.getByText(':pushpin:')).toBeTruthy()
  expect(screen.getByRole('progressbar').getAttribute('value')).toBe('2')
  vi.mocked(listMessages).mockResolvedValue({ items: [{ id: 1 }], nextCursor: null } as MessagePage)
  fireEvent.click(refresh)
  expect(await screen.findByRole('heading', { name: '보관함 도착' })).toBeTruthy()
})

it('skips the guide for a user with captured messages', async () => {
  vi.mocked(listMessages).mockResolvedValue({ items: [{ id: 1 }], nextCursor: null } as MessagePage)
  show()
  expect(await screen.findByRole('heading', { name: '보관함 도착' })).toBeTruthy()
})

it('shows a recoverable error instead of pretending that failed data is a new account', async () => {
  vi.mocked(listConnections).mockRejectedValueOnce(new Error('offline'))
  show()
  expect(await screen.findByRole('alert')).toBeTruthy()
  expect(screen.queryByRole('progressbar')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }))
  await waitFor(() => expect(screen.getByRole('progressbar').getAttribute('value')).toBe('0'))
})

it('allows revisiting the guide and counts only currently confirmed setup steps', async () => {
  vi.mocked(listMessages).mockResolvedValue({ items: [{ id: 1 }], nextCursor: null } as MessagePage)
  show('/welcome?review=1')
  expect(await screen.findByRole('progressbar')).toBeTruthy()
  expect(screen.queryByRole('heading', { name: '보관함 도착' })).toBeNull()
  expect(screen.getByRole('progressbar').getAttribute('value')).toBe('1')
})

it('invalidates a cached empty inbox before routing after the first capture', async () => {
  vi.mocked(listMessages).mockResolvedValue({ items: [{ id: 1 }], nextCursor: null } as MessagePage)
  const client = show('/welcome', true)
  expect(await screen.findByRole('heading', { name: '보관함 도착' })).toBeTruthy()
  expect(client.getQueryState(['messages', 'ALL', 'ALL'])?.isInvalidated).toBe(true)
})

it('switches the guide and rule destination to the selected workspace', async () => {
  vi.mocked(listConnections).mockResolvedValue([connection, { ...connection, id: 20, workspaceName: '두 번째 공간' }])
  show()
  const spaces = await screen.findByRole('combobox', { name: '안내받을 공간' })
  fireEvent.change(spaces, { target: { value: '20' } })
  await waitFor(() => expect(screen.getByRole('link', { name: /수집 규칙 설정하기/ }).getAttribute('href')).toBe('/rules?connectionId=20'))
  expect(listRules).toHaveBeenCalledWith(20)
})
