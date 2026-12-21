import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { providers } from '../../features/connections/api/connections'
import { useOnboarding } from '../../features/onboarding/model/useOnboarding'
import { CaptureInstructions } from '../../features/onboarding/ui/CaptureInstructions'
import { SetupStep } from '../../features/onboarding/ui/SetupStep'
import { categoryNames, displayEmojis } from '../../features/rules/api/rules'
import { Brand } from '../../shared/ui/Brand'
import { RequestState } from '../../shared/ui/RequestState'
import './welcome.css'

export function WelcomePage() {
  const [params, setParams] = useSearchParams()
  const progress = useOnboarding(params.get('connectionId'))
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const redirecting = progress.complete && params.get('review') !== '1'

  useEffect(() => {
    if (!redirecting) return
    let active = true
    void queryClient.invalidateQueries({ queryKey: ['messages'] }).then(() => {
      if (active) navigate('/inbox', { replace: true })
    })
    return () => { active = false }
  }, [navigate, queryClient, redirecting])

  if (redirecting) return <div className="route-status" role="status">보관한 메시지를 불러오고 있어요.</div>
  const { selected, hasRules, complete } = progress
  const completedSteps = Number(!!selected) + Number(hasRules) + Number(complete)
  const rule = progress.rules.find((item) => item.category === 'BOOKMARK') ?? progress.rules[0]

  function selectWorkspace(value: string) {
    const next = new URLSearchParams(params)
    next.set('connectionId', value)
    setParams(next)
  }

  return <div className="onboarding-layout">
    <header className="onboarding-header"><Brand /><Link to="/inbox">보관함으로 <span aria-hidden="true">↗</span></Link></header>
    <main className="onboarding-main">
      <div className="onboarding-heading">
        <p className="eyebrow">YOUR FIRST PICK</p>
        <h1>첫 번째 메시지를<br />함께 골라볼까요?</h1>
        <p>연결하고, 이모지를 고르고, 한 번 보관해 보세요.<br />중간에 나가도 설정한 내용은 그대로 이어져요.</p>
      </div>
      <RequestState loading={progress.loading} error={progress.error} retry={() => void progress.refresh()}>
        <div className="onboarding-progress">
          <label htmlFor="setup-progress">시작 준비 <strong>{completedSteps} / 3</strong></label>
          <progress id="setup-progress" value={completedSteps} max={3} />
        </div>
        {progress.available.length > 1 && <div className="onboarding-workspace">
          <label htmlFor="setup-workspace">안내받을 공간</label>
          <select id="setup-workspace" value={selected?.id} onChange={(event) => selectWorkspace(event.target.value)}>
            {progress.available.map((item) => <option key={item.id} value={item.id}>{providers[item.provider].name} · {item.workspaceName}</option>)}
          </select>
        </div>}
        <ol className="onboarding-steps">
          <SetupStep number="01" title="대화 공간 연결하기" done={!!selected} current={!selected} status={selected ? '연결 완료' : '여기서 시작'}>
            <p>{selected ? `${providers[selected.provider].name} · ${selected.workspaceName}에 연결되어 있어요.` : 'Slack 등 중요한 메시지가 있는 공간을 연결해 주세요.'}</p>
            <Link className={selected ? 'onboarding-link' : 'primary'} to="/connections">{selected ? '연결 관리하기' : '플랫폼 연결하기'} <span aria-hidden="true">↗</span></Link>
          </SetupStep>
          <SetupStep number="02" title="수집할 이모지 고르기" done={hasRules} current={!!selected && !hasRules} status={hasRules ? '설정 완료' : selected ? '지금 해보세요' : '연결 후 설정'}>
            <p>{hasRules && rule ? <>{displayEmojis[rule.category]} {rule.emoji} → {categoryNames[rule.category]} 규칙이 준비됐어요.</> : '예를 들어 📌는 북마크, 💡는 아이디어로 모아볼 수 있어요.'}</p>
            {selected && <Link className={hasRules ? 'onboarding-link' : 'primary'} to={`/rules?connectionId=${selected.id}`}>{hasRules ? '규칙 확인하기' : '수집 규칙 설정하기'} <span aria-hidden="true">↗</span></Link>}
          </SetupStep>
          <SetupStep number="03" title="메시지 하나 골라 담기" done={complete} current={hasRules && !complete} status={complete ? '첫 보관 완료' : hasRules ? '마지막 단계' : '규칙 설정 후 시작'}>
            <p>{complete ? '이미 보관한 메시지가 있어요. 이제 보관함에서 다시 꺼내보세요.' : '앱을 초대한 채널에서 설정한 이모지로 메시지에 새 반응을 남겨 주세요.'}</p>
            {selected && rule && !complete && <CaptureInstructions provider={selected.provider} emoji={rule.emoji} />}
            {hasRules && !complete && <button className="secondary" type="button" disabled={progress.checking} onClick={() => void progress.refresh()}>{progress.checking ? '확인 중…' : '반응했어요 · 저장 확인하기'}</button>}
          </SetupStep>
        </ol>
        <div className="onboarding-bottom">
          <p>지금 설정을 마치지 않아도 괜찮아요.<br />보관함이나 내 정보에서 시작 가이드를 다시 열 수 있어요.</p>
          <Link className="primary" to="/inbox">{complete ? '내 보관함 열기' : '나중에 하고 보관함으로'} <span aria-hidden="true">↗</span></Link>
        </div>
      </RequestState>
    </main>
  </div>
}
