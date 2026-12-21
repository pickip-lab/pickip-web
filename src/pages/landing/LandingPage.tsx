import { Link } from 'react-router'
import { useSession } from '../../features/auth/model/useSession'
import { Brand } from '../../shared/ui/Brand'
import { AppDownloads } from './ui/AppDownloads'
import { CaptureDemo } from './ui/CaptureDemo'
import './landing.css'

const copyrightYear = new Date().getFullYear()

const features = [
  { number: '01', title: '흐름을 끊지 않고, 골라 담기.', copy: '대화 중에 정해 둔 이모지만 눌러주세요. 따로 복사하거나 나에게 다시 보낼 필요 없이 보관해요.', detail: '이모지로 수집' },
  { number: '02', title: '쌓인 대화에도, 나만의 기준.', copy: '결정, 아이디어, 이슈, 북마크. 이모지와 분류를 연결해 메시지가 들어올 자리를 정해요.', detail: '규칙으로 분류' },
  { number: '03', title: '필요한 순간, 바로 그 메시지.', copy: '플랫폼과 분류로 골라 보고, 원문이 궁금하면 메신저의 대화로 돌아가세요.', detail: '보관함에서 다시 찾기' },
]

export function LandingPage() {
  const { status } = useSession()
  const signedIn = status === 'authenticated'
  const startUrl = signedIn ? '/inbox' : '/login'
  const startLabel = signedIn ? '내 보관함 열기' : '웹에서 바로 시작하기'
  return <div className="landing">
    <a className="landing-skip" href="#landing-main">본문으로 바로가기</a>
    <header className="landing-header"><div className="landing-nav"><Brand /><nav aria-label="서비스 안내"><a href="#how-it-works">사용 방법</a><a href="#downloads">앱 다운로드</a><Link className="landing-nav-start" to={startUrl}>{signedIn ? '내 보관함' : '시작하기'} <span aria-hidden="true">↗</span></Link></nav></div></header>
    <main id="landing-main">
      <section className="landing-hero" aria-labelledby="hero-title">
        <div className="hero-copy"><p className="eyebrow">PICK IT, KEEP IT.</p><h1 id="hero-title">중요한 대화,<br /><em>이모지 하나로.</em></h1><p className="hero-description">흘러가는 메시지 속 꼭 남기고 싶은 순간.<br />골라 두고, 필요할 때 다시 꺼내보세요.</p>
          <div className="hero-actions"><Link className="landing-button" to={startUrl}>{startLabel} <span aria-hidden="true">↗</span></Link><a className="landing-button landing-button-outline" href="#downloads">앱 다운로드 <span aria-hidden="true">↓</span></a></div>
          <p className="hero-footnote">설치 없이 웹에서 · 카카오 계정으로 간편하게</p>
        </div><CaptureDemo />
      </section>
      <div className="landing-platforms"><span>대화는 익숙한 곳에서, 보관은 한곳에서.</span><ul aria-label="지원하는 메신저"><li>Slack</li><li>Discord</li><li>Mattermost</li></ul></div>
      <section id="how-it-works" className="landing-features" aria-labelledby="features-title">
        <div className="landing-section-head"><p className="eyebrow">LESS SEARCHING. MORE KEEPING.</p><h2 id="features-title">대화는 흘러가도,<br />중요한 건 남도록.</h2></div>
        <div className="landing-feature-grid">{features.map((feature) => <article key={feature.number}><span className="feature-number">{feature.number}</span><p className="feature-detail">{feature.detail}</p><h3>{feature.title}</h3><p>{feature.copy}</p></article>)}</div>
        <div className="landing-start-note"><span>처음이라도 괜찮아요. 연결부터 첫 보관까지 함께 안내해 드려요.</span><Link to={signedIn ? '/welcome?review=1' : '/login'}>시작해 보기 <span aria-hidden="true">↗</span></Link></div>
      </section>
      <AppDownloads />
      <section className="landing-faq" aria-labelledby="faq-title"><div><p className="eyebrow">GOOD TO KNOW</p><h2 id="faq-title">시작하기 전에.</h2></div><div>
        <details><summary>앱을 설치해야 사용할 수 있나요?</summary><p>설치 없이 웹에서 사용할 수 있어요. 웹과 앱에서 같은 카카오 계정을 사용하면 같은 보관함을 이용할 수 있어요.</p></details>
        <details><summary>메신저의 모든 대화를 가져오나요?</summary><p>연결과 수집 규칙을 설정한 뒤, 연결한 사용자가 정해 둔 이모지로 반응한 메시지를 수집해요. Slack에서는 PICKIP이 참여한 채널에서 사용할 수 있어요.</p></details>
        <details><summary>이모지 반응을 지우면 보관한 메시지도 사라지나요?</summary><p>이미 보관한 메시지는 유지돼요. 삭제하고 싶을 때 PICKIP 보관함에서 직접 삭제할 수 있어요.</p></details>
      </div></section>
    </main>
    <footer className="landing-footer"><Brand /><span>Pick it, Keep it.</span><small>© {copyrightYear} PICKIP</small></footer>
  </div>
}
