// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { useSession } from '../../features/auth/model/useSession'
import { storeLinks } from '../../features/downloads/model/storeLinks'
import { LandingPage } from './LandingPage'

vi.mock('../../features/auth/model/useSession', () => ({ useSession: vi.fn(() => ({ status: 'anonymous' })) }))
vi.mock('../../features/downloads/model/storeLinks', () => ({ storeLinks: { ios: null, android: null } }))
afterEach(() => { cleanup(); vi.clearAllMocks(); storeLinks.ios = null; storeLinks.android = null })

it('offers web sign-in and honest release status without requiring a download', () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>)
  expect(screen.getAllByRole('link', { name: /웹에서 바로 시작하기/ })[0].getAttribute('href')).toBe('/login')
  expect(screen.getAllByText('출시 준비 중')).toHaveLength(2)
  expect(screen.queryByRole('link', { name: /App Store에서 다운로드/ })).toBeNull()
  expect(screen.queryByRole('img', { name: /다운로드 QR 코드/ })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: '예시 메시지에 핀 반응을 달아 보관하기' }))
  expect(screen.getByText('보관 완료')).toBeTruthy()
  expect(screen.getByRole('status').textContent).toContain('금요일')
  fireEvent.click(screen.getByRole('button', { name: '다시 해보기' }))
  expect(screen.queryByText('보관 완료')).toBeNull()
})

it('opens the inbox for an existing session', () => {
  vi.mocked(useSession).mockReturnValueOnce({ status: 'authenticated' })
  render(<MemoryRouter><LandingPage /></MemoryRouter>)
  expect(screen.getByRole('link', { name: /내 보관함 열기/ }).getAttribute('href')).toBe('/inbox')
})

it('renders a store link and local QR only for a configured release', async () => {
  storeLinks.android = 'https://play.google.com/store/apps/details?id=com.pickiplab.pickip'
  render(<MemoryRouter><LandingPage /></MemoryRouter>)
  const link = screen.getByRole('link', { name: /Google Play에서 다운로드/ })
  expect(link.getAttribute('href')).toBe(storeLinks.android)
  expect(link.getAttribute('rel')).toContain('noopener')
  expect(await screen.findByTitle('Android 다운로드 QR 코드')).toBeTruthy()
  expect(screen.getAllByText('출시 준비 중')).toHaveLength(1)
})
