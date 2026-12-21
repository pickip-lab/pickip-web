import { QRCodeSVG } from 'qrcode.react'

export default function StoreQr({ url, name }: { url: string; name: string }) {
  return <div className="store-qr">
    <QRCodeSVG value={url} size={120} marginSize={4} title={`${name} 다운로드 QR 코드`} />
    <span>휴대폰으로 스캔하세요</span>
  </div>
}
