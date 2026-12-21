export type MobilePlatform = 'ios' | 'android'

export function storeUrl(platform: MobilePlatform, value: string | undefined): string | null {
  if (!value?.trim() || value.length > 1024) return null
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null
    if (platform === 'ios') {
      return url.hostname === 'apps.apple.com' && /\/app\/(?:[^/]+\/)?id\d+\/?$/.test(url.pathname) ? url.href : null
    }
    return url.hostname === 'play.google.com' && url.pathname === '/store/apps/details' && url.searchParams.get('id') === 'com.pickiplab.pickip' ? url.href : null
  } catch { return null }
}

export const storeLinks = {
  ios: storeUrl('ios', import.meta.env.VITE_IOS_APP_STORE_URL),
  android: storeUrl('android', import.meta.env.VITE_ANDROID_PLAY_STORE_URL),
}
