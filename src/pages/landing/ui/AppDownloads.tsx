import { Link } from 'react-router'
import { androidRelease } from '../../../features/downloads/model/androidRelease'
import { storeLinks, type MobilePlatform } from '../../../features/downloads/model/storeLinks'
import StoreQr from './StoreQr'

const stores: { platform: MobilePlatform; name: string; store: string; mark: string }[] = [
  { platform: 'ios', name: 'iPhone', store: 'App Store', mark: 'iOS' },
  { platform: 'android', name: 'Android', store: 'Google Play', mark: 'Android' },
]

export function AppDownloads() {
  return <section id="downloads" className="landing-downloads" aria-labelledby="downloads-title">
    <div className="landing-section-head"><p className="eyebrow">PICK YOUR WAY</p><h2 id="downloads-title">어디서든, 나의 보관함.</h2><p>설치 없이 웹에서 시작하고,<br />Android 앱에서도 같은 계정으로 이어가세요.</p></div>
    <div className="download-grid">{stores.map(({ platform, name, store, mark }) => {
      const storeLink = storeLinks[platform]
      const apk = platform === 'android' && !storeLink ? androidRelease : null
      const url = storeLink ?? apk?.downloadUrl
      return <article className="download-card" key={platform}>
        <span className="device-mark" aria-hidden="true">{mark}</span><h3>{name}에서 PICKIP</h3>
        {url ? <>
          <a className="primary" href={url} target="_blank" rel="noopener noreferrer" aria-describedby={apk ? 'android-install-summary' : undefined}>{apk ? 'Android APK 다운로드' : `${store}에서 다운로드 ↗`}</a>
          {apk && <>
            <p id="android-install-summary">v{apk.version} · 테스트 버전 · 무료 직접 설치<br />Google Play에 등록되지 않은 앱입니다.</p>
            <details className="apk-install-guide">
              <summary>설치·업데이트 방법</summary>
              <ol>
                <li>Android 휴대폰에서 APK를 다운로드하고 파일을 열어 주세요.</li>
                <li>기기에서 요청하면 파일을 연 브라우저나 파일 앱의 ‘이 출처의 앱 설치 허용’을 직접 켠 뒤 설치해 주세요. 설치 후에는 다시 끌 수 있어요.</li>
                <li>새 버전도 이곳에서 내려받아 업데이트해 주세요. 기존 앱을 삭제할 필요는 없어요.</li>
              </ol>
              <p>설치가 어려우면 웹에서도 같은 계정으로 사용할 수 있어요.</p>
              <a className="apk-release-link" href={apk.detailsUrl} target="_blank" rel="noopener noreferrer">버전 정보·파일 확인 ↗</a>
            </details>
          </>}
          <StoreQr url={url} name={name} />
        </> : <><span className="release-status">출시 준비 중</span><p>앱을 준비하고 있어요.<br />지금은 웹에서 먼저 만나보세요.</p></>}
      </article>
    })}</div>
    <Link className="landing-text-link" to="/login">웹에서 바로 시작하기 <span aria-hidden="true">↗</span></Link>
  </section>
}
