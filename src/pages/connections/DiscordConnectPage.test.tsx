// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router'
import { DiscordConnectPage } from './DiscordConnectPage'
import { connectDiscordGuild, listDiscordGuilds } from '../../features/connections/api/discordFlow'

vi.mock('../../features/connections/api/discordFlow', async original => ({
  ...await original<typeof import('../../features/connections/api/discordFlow')>(),
  listDiscordGuilds: vi.fn(), connectDiscordGuild: vi.fn(),
}))
const ticket = 'a'.repeat(43)
function show(hash: string) {
  return render(<MemoryRouter initialEntries={[`/discord/connect${hash}`]}><DiscordConnectPage /></MemoryRouter>)
}
afterEach(() => { cleanup(); vi.resetAllMocks() })

it('offers a member flow and a server installation flow', () => {
  show(`#start=${ticket}`)
  expect(screen.getByRole('button', { name: /이미 설치된 서버 연결/ })).toBeTruthy()
  expect(screen.getByRole('button', { name: /새 서버에 PICKIP 설치/ })).toBeTruthy()
})

it('allows selecting an installed guild and displays a native return link', async () => {
  vi.mocked(listDiscordGuilds).mockResolvedValue([{ id: '123', name: 'Team' }])
  vi.mocked(connectDiscordGuild).mockResolvedValue('pickip://platform/callback?provider=discord&connectionId=2')
  show(`#select=${ticket}`)
  fireEvent.click(await screen.findByRole('button', { name: /Team/ }))
  expect(connectDiscordGuild).toHaveBeenCalledWith(ticket, '123')
  expect((await screen.findByRole('link', { name: 'PICKIP으로 돌아가기' })).getAttribute('href')).toContain('pickip://platform/callback')
})

it('explains when no server is eligible', async () => {
  vi.mocked(listDiscordGuilds).mockResolvedValue([])
  show(`#select=${ticket}`)
  expect(await screen.findByText(/연결할 수 있는 서버가 없어요/)).toBeTruthy()
})
