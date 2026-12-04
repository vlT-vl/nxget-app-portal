const APP_HASH_RE = /^#\/app\/([A-Za-z0-9._~%-]+)$/

export const readAppId = () => {
  const match = window.location.hash.match(APP_HASH_RE)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return null
  }
}

export const appHash = id => `#/app/${encodeURIComponent(id)}`

export const appUrl = id => `${window.location.origin}${window.location.pathname}${appHash(id)}`

export const cleanUrl = () => `${window.location.pathname}${window.location.search}`
