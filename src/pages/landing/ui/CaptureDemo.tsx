import { useState } from 'react'
import pickipIcon from '../../../shared/assets/pickip-icon.png'

export function CaptureDemo() {
  const [saved, setSaved] = useState(false)
  return <div className="capture-demo" aria-label="이모지로 메시지를 보관하는 예시">
    <div className="demo-label"><span className="demo-dot" />미리보기 · 예시 데이터</div>
    <div className="demo-chat">
      <div className="demo-chat-top"><span aria-hidden="true">#</span> product-team <span>Slack</span></div>
      <div className="demo-message"><span className="demo-avatar" aria-hidden="true">지</span><div><div className="demo-author">지은 <span>오후 2:30</span></div><p>이번 릴리스는 금요일로 확정할게요.<br />최종 일정은 이 메시지를 참고해 주세요.</p>
        <button className={`demo-reaction ${saved ? 'is-saved' : ''}`} type="button" disabled={saved} onClick={() => setSaved(true)} aria-label="예시 메시지에 핀 반응을 달아 보관하기">📌 <span>{saved ? '1' : '＋'}</span></button>
      </div></div>
    </div>
    <div className="demo-transfer" aria-hidden="true"><span />↓<span /></div>
    <div className={`demo-inbox ${saved ? 'is-saved' : ''}`}>
      <div className="demo-inbox-title"><img src={pickipIcon} alt="" /> 내 보관함 <span>{saved ? '보관 완료' : '메시지를 기다리고 있어요'}</span></div>
      <div className="demo-result" role="status" aria-live="polite">{saved ? <><span className="demo-result-category">북마크</span><strong>이번 릴리스는 금요일로 확정할게요.</strong><small>Slack · #product-team</small></> : <p>위 메시지의 📌를 눌러보세요.<br />중요한 대화가 이곳에 모여요.</p>}</div>
    </div>
    <div className="demo-caption">{saved ? <><span>필요할 때, 다시 꺼내보세요.</span><button type="button" onClick={() => setSaved(false)}>다시 해보기</button></> : <span>메시지에 반응 하나. 보관은 PICKIP이.</span>}</div>
  </div>
}
