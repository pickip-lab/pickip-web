import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { authSession } from '../../shared/api/authSession'
import { consumeVerifier } from '../../features/auth/model/pkce'
import { Brand } from '../../shared/ui/Brand'
import pickipIcon from '../../shared/assets/pickip-icon.png'

export function AuthCallbackPage() {
  const navigate = useNavigate()
  const { search } = useLocation()
  const started = useRef(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (started.current) return
    started.current = true
    const params = new URLSearchParams(search)
    const code = params.get('code')
    // Keep the router's history state while removing the one-time code from the URL.
    window.history.replaceState(window.history.state, '', '/auth/callback')

    async function finishLogin() {
      if (params.has('error')) {
        setError('카카오 로그인이 취소되었거나 완료되지 않았어요. 다시 시작해 주세요.')
        return
      }
      try {
        if (!code) {
          // A reload after a completed exchange can recover the existing session.
          if (await authSession.refresh()) {
            navigate('/welcome', { replace: true })
            return
          }
          setError('로그인 요청이 끝났거나 만료되었어요. 다시 로그인해 주세요.')
          return
        }
        const verifier = await consumeVerifier(params.get('codeChallenge'))
        if (!verifier) {
          setError('로그인 요청을 찾을 수 없어요. 처음 시작한 브라우저에서 다시 로그인해 주세요.')
          return
        }
        await authSession.exchange(code, verifier)
        navigate('/welcome', { replace: true })
      } catch {
        setError('로그인을 완료하지 못했어요. 잠시 후 다시 로그인해 주세요.')
      }
    }

    void finishLogin()
  }, [navigate, search])

  return (
    <main className="welcome-layout">
      <header className="welcome-head"><Brand /></header>
      <div className="welcome-center auth-result">
        <img className="logo-large" src={pickipIcon} alt="" />
        <p className="eyebrow">ONE MOMENT</p>
        <h1>{error ? '로그인을 완료하지 못했어요' : '로그인을 확인하고 있어요'}</h1>
        <p role={error ? 'alert' : 'status'}>{error || '잠시만 기다려 주세요.'}</p>
        {error && <button type="button" className="primary" onClick={() => navigate('/login', { replace: true })}>로그인으로 돌아가기</button>}
      </div>
    </main>
  )
}
