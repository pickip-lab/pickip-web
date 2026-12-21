import { Link } from 'react-router'
import { storeLinks, type MobilePlatform } from '../../../features/downloads/model/storeLinks'

import StoreQr from './StoreQr'
const stores: { platform: MobilePlatform; name: string; store: string; mark: string }[] = [
  { platform: 'ios', name: 'iPhone', store: 'App Store', mark: 'iOS' },
  { platform: 'android', name: 'Android', store: 'Google Play', mark: 'Android' },
]

export function AppDownloads() {
  return <section id="downloads" className="landing-downloads" aria-labelledby="downloads-title">
    <div className="landing-section-head"><p className="eyebrow">PICK YOUR WAY</p><h2 id="downloads-title">어디서든, 나의 보관함.</h2><p>설치 없이 웹에서 시작하고,<br />앱에서도 같은 계정으로 이어가세요.</p></div>
    <div className="download-grid">{stores.map(({ platform, name, store, mark }) => {
      const url = storeLinks[platform]
      return <article className="download-card" key={platform}>
        <span className="device-mark" aria-hidden="true">{mark}</span><h3>{name}에서 PICKIP</h3>
        {url ? <>
          <a className="primary" href={url} target="_blank" rel="noopener noreferrer">{store}에서 다운로드 ↗</a>
          <StoreQr url={url} name={name} />
        </> : <><span className="release-status">출시 준비 중</span><p>앱을 준비하고 있어요.<br />지금은 웹에서 먼저 만나보세요.</p></>}
      </article>
    })}</div>
    <Link className="landing-text-link" to="/login">웹에서 바로 시작하기 <span aria-hidden="true">↗</span></Link>
  </section>
}
