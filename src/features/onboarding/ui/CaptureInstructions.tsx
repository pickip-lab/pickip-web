import { providers, type Provider } from '../../connections/api/connections'

export function CaptureInstructions({ provider, emoji }: { provider: Provider; emoji: string }) {
  return <div className="onboarding-instructions">
    <h3>{providers[provider].name}에서 이렇게 해보세요</h3>
    {provider === 'SLACK' ? <ol>
      <li>보관할 메시지가 있는 Slack 채널을 열어요.</li>
      <li>채널에서 <code>/invite @PICKIP</code>을 입력해 앱을 초대해요. 이미 참여 중이면 다음으로 넘어가세요.</li>
      <li>메시지에 <strong>:{emoji}:</strong> 반응을 새로 남겨요.</li>
    </ol> : <p>해당 채널에 PICKIP 봇이 참여하고 메시지·반응을 읽을 수 있는지 확인한 뒤 <strong>{emoji}</strong> 반응을 새로 남겨 주세요.</p>}
    <p>첫 메시지가 도착하면 보관함으로 안내해 드려요. 이 화면을 열어두면 10초마다 확인해요.</p>
  </div>
}
