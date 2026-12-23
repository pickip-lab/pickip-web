import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { Brand } from '../../shared/ui/Brand'
import { errorMessage } from '../../shared/ui/errorMessage'
import { authorizeDiscordFlow, cancelDiscordFlow, connectDiscordGuild, listDiscordGuilds, parseDiscordFlow, type DiscordFlow, type DiscordGuild, type DiscordMode } from '../../features/connections/api/discordFlow'
import './discord-connect.css'

export function DiscordConnectPage() {
  const { hash } = useLocation()
  return <DiscordFlowContent key={hash} flow={parseDiscordFlow(hash)} />
}

function DiscordFlowContent({ flow }: { flow: DiscordFlow | null }) {
  const phase = flow?.phase
  const ticket = flow?.ticket
  const [guilds, setGuilds] = useState<DiscordGuild[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [returnUrl, setReturnUrl] = useState('')
  const [cancelled, setCancelled] = useState(false)

  useEffect(() => {
    if (phase !== 'select' || !ticket) return
    const controller = new AbortController()
    void listDiscordGuilds(ticket, controller.signal).then(setGuilds).catch((cause: unknown) => {
      if (!controller.signal.aborted) setError(errorMessage(cause))
    })
    return () => controller.abort()
  }, [phase, ticket])

  async function authorize(mode: DiscordMode) {
    if (!ticket || busy) return
    setBusy(true)
    setError('')
    try {
      window.location.assign(await authorizeDiscordFlow(ticket, mode))
    } catch (cause) {
      setError(errorMessage(cause))
      setBusy(false)
    }
  }

  async function finish(guildId?: string) {
    if (!ticket || busy) return
    setBusy(true)
    setError('')
    try {
      const url = guildId ? await connectDiscordGuild(ticket, guildId) : await cancelDiscordFlow(ticket)
      setCancelled(!guildId)
      setReturnUrl(url)
      // A user-initiated link reliably opens the native app from its OAuth browser.
      if (new URL(url).origin === window.location.origin) window.location.assign(url)
    } catch (cause) {
      setError(errorMessage(cause))
      setBusy(false)
    }
  }

  return <main className="discord-connect" aria-labelledby="discord-connect-title">
    <header><Brand /></header>
    <section className="card discord-connect-card">
      <span className="platform-icon" aria-hidden="true">D</span>
      <h1 id="discord-connect-title">{returnUrl ? cancelled ? '연결을 취소했어요' : 'Discord 연결 완료' : phase === 'select' ? '연결할 서버 선택' : 'Discord 연결'}</h1>
      {returnUrl ? <>
        <p>{cancelled ? '언제든 다시 연결할 수 있어요.' : '이제 수집 규칙을 설정하고 메시지를 보관해 보세요.'}</p>
        <a className="primary" href={returnUrl}>PICKIP으로 돌아가기</a>
      </> : !flow ? <>
        <p>연결 요청이 만료되었거나 올바르지 않아요. PICKIP에서 Discord 연결을 다시 시작해 주세요.</p>
        <Link className="secondary link-button" to="/connections">플랫폼 연결로 돌아가기</Link>
      </> : <>
        {phase === 'start' ? <>
          <p>서버에 PICKIP 봇이 설치되어 있는지에 따라 연결 방법을 선택해 주세요.</p>
          <button className="discord-connect-option" type="button" disabled={busy} onClick={() => void authorize('MEMBER')}>
            <strong>이미 설치된 서버 연결</strong><span>서버 멤버라면 누구나 자신의 Discord 계정을 연결할 수 있어요.</span><span aria-hidden="true">→</span>
          </button>
          <button className="discord-connect-option" type="button" disabled={busy} onClick={() => void authorize('INSTALL')}>
            <strong>새 서버에 PICKIP 설치</strong><span>서버 관리 권한이 있어야 봇을 설치할 수 있어요.</span><span aria-hidden="true">→</span>
          </button>
        </> : <>
          <p>내가 속한 서버 중 PICKIP 설치 기록이 있는 서버를 표시해요.</p>
          {guilds === null && !error && <p role="status">서버 목록을 불러오고 있어요.</p>}
          {guilds?.length === 0 && <p className="discord-connect-empty">연결할 수 있는 서버가 없어요. 서버 관리자에게 PICKIP 설치를 요청하거나 연결을 다시 시작해 주세요.</p>}
          {guilds?.map(guild => <button className="discord-connect-option" key={guild.id} type="button" disabled={busy} onClick={() => void finish(guild.id)}><strong>{guild.name}</strong><span>이 서버 연결하기</span><span aria-hidden="true">→</span></button>)}
        </>}
        {error && <p className="form-error" role="alert">{error}</p>}
        {busy && <p role="status">요청을 처리하고 있어요.</p>}
        <button className="secondary" type="button" disabled={busy} onClick={() => void finish()}>취소하고 돌아가기</button>
      </>}
    </section>
  </main>
}
