// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { useSession } from '../../features/auth/model/useSession'
import { androidRelease } from '../../features/downloads/model/androidRelease'
import { storeLinks } from '../../features/downloads/model/storeLinks'
import { LandingPage } from './LandingPage'

vi.mock('../../features/auth/model/useSession', () => ({ useSession: vi.fn(() => ({ status: 'anonymous' })) }))
vi.mock('../../features/downloads/model/storeLinks', () => ({ storeLinks: { ios: null, android: null } }))
vi.mock('../../features/downloads/model/androidRelease', () => ({ androidRelease: { version: '0.1.0', versionCode: 2, downloadUrl: 'https://github.com/pickip-lab/pickip-web/releases/download/android-v0.1.0-2/pickip-android-0.1.0.apk', detailsUrl: 'https://github.com/pickip-lab/pickip-web/releases/tag/android-v0.1.0-2' } }))
afterEach(() => { cleanup(); vi.clearAllMocks(); storeLinks.ios = null; storeLinks.android = null })

it('offers web sign-in and honest release status without requiring a download', () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>)
  expect(screen.getAllByRole('link', { name: /웹에서 바로 시작하기/ })[0].getAttribute('href')).toBe('/login')
  expect(screen.getAllByText('출시 준비 중')).toHaveLength(1)
  expect(screen.queryByRole('link', { name: /App Store에서 다운로드/ })).toBeNull()
  expect(screen.queryByRole('link', { name: /Google Play에서 다운로드/ })).toBeNull()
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

it('offers the published APK with installation and manual update guidance', async () => {
  render(<MemoryRouter><LandingPage /></MemoryRouter>)
  const download = screen.getByRole('link', { name: 'Android APK 다운로드' })
  expect(download.getAttribute('href')).toBe(androidRelease.downloadUrl)
  expect(download.getAttribute('aria-describedby')).toBe('android-install-summary')
  expect(screen.getByText(/Google Play에 등록되지 않은 앱/)).toBeTruthy()
  const guide = screen.getByText('설치·업데이트 방법')
  fireEvent.click(guide)
  expect(guide.closest('details')?.open).toBe(true)
  expect(screen.getByText(/새 버전도 이곳에서 내려받아 업데이트/)).toBeTruthy()
  expect(screen.getByRole('link', { name: /버전 정보·파일 확인/ }).getAttribute('href')).toBe(androidRelease.detailsUrl)
  expect(await screen.findByTitle('Android 다운로드 QR 코드')).toBeTruthy()
})
