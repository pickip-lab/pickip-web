// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { authorizeDiscordFlow, connectDiscordGuild, listDiscordGuilds, parseDiscordFlow, validateDiscordReturnUrl } from './discordFlow'

const ticket = 'a'.repeat(43)
afterEach(() => vi.unstubAllGlobals())

it('accepts only one well-formed phase ticket', () => {
  expect(parseDiscordFlow(`#start=${ticket}`)).toEqual({ phase: 'start', ticket })
  expect(parseDiscordFlow(`#select=${ticket}`)).toEqual({ phase: 'select', ticket })
  expect(parseDiscordFlow(`#start=${ticket}&select=${ticket}`)).toBeNull()
  expect(parseDiscordFlow('#start=invalid')).toBeNull()
})

it('sends the one-time ticket in a POST body without login cookies', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify([{ id: '123', name: 'Team' }])))
  vi.stubGlobal('fetch', fetch)
  await expect(listDiscordGuilds(ticket)).resolves.toEqual([{ id: '123', name: 'Team' }])
  expect(fetch).toHaveBeenCalledWith('/api/v1/platform-connections/discord/flow/guilds', expect.objectContaining({
    method: 'POST', credentials: 'omit', body: JSON.stringify({ ticket }), referrerPolicy: 'no-referrer',
  }))
})

it('rejects unexpected OAuth and return targets', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ authorizationUrl: 'https://discord.com.evil.example/oauth2/authorize' }))))
  await expect(authorizeDiscordFlow(ticket, 'MEMBER')).rejects.toThrow()
  expect(() => validateDiscordReturnUrl('https://evil.example/connections/callback?provider=discord&connectionId=2', 'https://pickip.example')).toThrow()
  expect(() => validateDiscordReturnUrl('pickip://other/callback?provider=discord&connectionId=2')).toThrow()
  expect(validateDiscordReturnUrl('pickip://platform/callback?provider=discord&connectionId=2')).toBe('pickip://platform/callback?provider=discord&connectionId=2')
  expect(validateDiscordReturnUrl('https://pickip.example/connections/callback?provider=discord&error=authorization_denied', 'https://pickip.example')).toContain('authorization_denied')
})

it('returns to the native app after selecting a guild', async () => {
  const url = 'pickip://platform/callback?provider=discord&connectionId=2'
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ returnUrl: url }))))
  await expect(connectDiscordGuild(ticket, '123')).resolves.toBe(url)
})
