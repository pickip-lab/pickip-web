import { errorFromResponse } from '../../../shared/api/ApiError'
import { jsonBody } from '../../../shared/api/client'

export type DiscordMode = 'INSTALL' | 'MEMBER'
export type DiscordGuild = { id: string; name: string }
export type DiscordFlow = { phase: 'start' | 'select'; ticket: string }

export function parseDiscordFlow(hash: string): DiscordFlow | null {
  const params = new URLSearchParams(hash.slice(1))
  const entries = [...params.entries()]
  if (entries.length !== 1) return null
  const [phase, ticket] = entries[0]
  if ((phase !== 'start' && phase !== 'select') || !/^[A-Za-z0-9_-]{43}$/.test(ticket)) return null
  return { phase, ticket }
}

async function requestFlow<T>(action: string, payload: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/v1/platform-connections/discord/flow/${action}`, {
    method: 'POST', ...jsonBody(payload), credentials: 'omit', referrerPolicy: 'no-referrer', signal,
  })
  if (!response.ok) throw await errorFromResponse(response)
  return response.json() as Promise<T>
}

export async function authorizeDiscordFlow(ticket: string, mode: DiscordMode): Promise<string> {
  const { authorizationUrl } = await requestFlow<{ authorizationUrl: string }>('authorize', { ticket, mode })
  const url = new URL(authorizationUrl)
  if (url.protocol !== 'https:' || url.host !== 'discord.com' || url.pathname !== '/oauth2/authorize' || url.username || url.password) {
    throw new Error('Invalid Discord authorization URL')
  }
  return url.href
}

export const listDiscordGuilds = (ticket: string, signal?: AbortSignal) =>
  requestFlow<DiscordGuild[]>('guilds', { ticket }, signal)

export function validateDiscordReturnUrl(returnUrl: string, origin = window.location.origin): string {
  const url = new URL(returnUrl)
  const web = url.origin === origin && url.pathname === '/connections/callback'
  const app = url.protocol === 'pickip:' && url.host === 'platform' && url.pathname === '/callback'
  const connectionId = url.searchParams.get('connectionId')
  const result = connectionId !== null && /^[1-9]\d*$/.test(connectionId)
    || url.searchParams.get('error') === 'authorization_denied'
  if ((!web && !app) || url.username || url.password || url.hash || url.searchParams.get('provider') !== 'discord' || !result) {
    throw new Error('Invalid Discord return URL')
  }
  return url.href
}

export async function connectDiscordGuild(ticket: string, guildId: string): Promise<string> {
  const { returnUrl } = await requestFlow<{ returnUrl: string }>('connect', { ticket, guildId })
  return validateDiscordReturnUrl(returnUrl)
}

export async function cancelDiscordFlow(ticket: string): Promise<string> {
  const { returnUrl } = await requestFlow<{ returnUrl: string }>('cancel', { ticket })
  return validateDiscordReturnUrl(returnUrl)
}
