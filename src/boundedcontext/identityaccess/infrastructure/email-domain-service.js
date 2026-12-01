// The optional third-party check shares only the domain, never the mailbox.
export function domainOf(email) {
  const parts = email.trim().split('@')
  if (parts.length !== 2 || !parts[0] || /\s/.test(parts[0])) return null
  const domain = parts[1].toLowerCase()
  if (domain.length > 253 || !domain.includes('.') || domain.split('.').some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return null
  return domain
}
export function classifyMx(data) {
  if (data?.Status === 3) return 'domainNotFound'
  if (data?.Status !== 0) return 'unavailable'
  const targets = (Array.isArray(data.Answer) ? data.Answer : [])
    .filter(a => a?.type === 15 && typeof a.data === 'string')
    .map(a => a.data.trim().split(/\s+/)).filter(a => a.length === 2 && /^\d+$/.test(a[0])).map(a => a[1])
  return targets.some(t => t && t !== '.') ? 'mailExchangeFound' : targets.includes('.') ? 'nullMx' : 'noMxFound'
}
export async function checkEmailDomain(email) {
  const domain = domainOf(email)
  if (!domain) return 'invalid'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  try {
    const url = new URL('https://dns.google/resolve')
    url.search = new URLSearchParams({name:domain, type:'MX'})
    const response = await fetch(url, {signal:controller.signal, headers:{Accept:'application/dns-json'}, credentials:'omit', referrerPolicy:'no-referrer'})
    return response.ok ? classifyMx(await response.json()) : 'unavailable'
  } catch { return 'unavailable' } finally { clearTimeout(timer) }
}
