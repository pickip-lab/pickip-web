import { describe, expect, it } from 'vitest'
import { storeUrl } from './storeLinks'

describe('public app download destinations', () => {
  it('accepts official App Store and matching Android app links', () => {
    expect(storeUrl('ios', 'https://apps.apple.com/kr/app/pickip/id123456789')).toBe('https://apps.apple.com/kr/app/pickip/id123456789')
    expect(storeUrl('android', 'https://play.google.com/store/apps/details?id=com.pickiplab.pickip')).toBe('https://play.google.com/store/apps/details?id=com.pickiplab.pickip')
  })
  it('keeps unconfigured or invalid destinations unavailable', () => {
    for (const value of [undefined, '', 'https://apps.apple.com/app/id123?tracking=' + 'a'.repeat(1100), 'not a URL', 'javascript:alert(1)', 'http://apps.apple.com/app/id123', 'https://apps.apple.com.evil.test/app/id123', 'https://user:secret@apps.apple.com/app/id123', 'https://apps.apple.com/app/not-an-app']) {
      expect(storeUrl('ios', value)).toBeNull()
    }
    expect(storeUrl('android', 'https://play.google.com/store/apps/details?id=another.app')).toBeNull()
    expect(storeUrl('android', 'https://example.com/store/apps/details?id=com.pickiplab.pickip')).toBeNull()
  })
})
