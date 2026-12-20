const rates = 'https://ratescan.in/api/v1/'
const funds = 'https://api.mfapi.in/mf'
class LookupError extends Error {}
function check(condition, message = 'Unexpected provider data. Please try again later.') {
  if (!condition) throw new LookupError(message)
}
function date(value) {
  return typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value)
}
function normalize(data, bankId) {
  check(Array.isArray(data.rates))
  const rows = data.rates.filter(r => r && (!bankId || r.bankId === bankId) &&
    ['SAVINGS','FD'].includes(r.product) && Number.isFinite(r.ratePercent)).map(r => ({
      bankId: r.bankId, bankName: r.bankName, product: r.product, customer: r.customer, ratePercent: r.ratePercent,
      amount: r.amount, tenure: r.tenure, callable: r.callable, payoutBasis: r.payoutBasis,
      effective: r.source?.effectiveDate || null, checked: r.source?.checkedAt || null,
      url: /^https?:\/\//i.test(r.source?.url) ? r.source.url : null
    }))
  return { rows, updated: data.generatedAt, stale: data.freshness?.stale === true }
}

export function createMarket({ request = fetch, key = process.env.RATESCAN_API_KEY, now = Date.now } = {}) {
  const cache = new Map()
  async function get(url) {
    const entry = cache.get(url)
    if (entry && entry.until > now()) return entry.promise
    const promise = (async () => {
      const response = await request(url, {
        redirect: 'error', signal: AbortSignal.timeout(12000),
        headers: key && url.startsWith(rates) ? { 'X-API-Key': key } : {}
      })
      if ([401,403].includes(response.status)) throw new LookupError('RateScan access denied. Check the server key and plan.')
      if (response.status === 429) throw new LookupError('Provider request limit reached. Try again later.')
      check(response.ok, 'Provider unavailable. Try again later.')
      return response.json()
    })()
    if (cache.size >= 60) cache.delete(cache.keys().next().value)
    cache.set(url, { promise, until: now() + 900000 })
    try { return await promise } catch (error) { cache.delete(url); throw error }
  }

  return async function lookup({ action, query = '', code, offset = 0, start, end, bankId, product, days }) {
    check(typeof query === 'string' && query.length <= 100, 'Check your search.')
    if (action === 'banks' || action === 'bank') {
      const directory = await get(rates + 'banks.json')
      check(Array.isArray(directory.banks))
      const banks = directory.banks.filter(b => b?.id && b.name)
      if (action === 'banks') return { banks, updated: directory.generatedAt, open: !key }
      const bank = banks.find(b => b.id === bankId)
      check(bank, 'Choose a bank from the directory.')
      const result = normalize(await get(rates + 'banks/' + encodeURIComponent(bank.id) + '.json'), bank.id)
      check(days == null || (Number.isInteger(days) && days > 0), 'Use whole days.')
      return { ...result, bank, rows: result.rows.filter(row => (!product || row.product === product) &&
        (days == null || (row.tenure?.minDays <= days && (row.tenure.maxDays === null || row.tenure.maxDays >= days)))) }
    }
    if (action === 'bulk' || action === 'savings') {
      check(key, 'Commercial RateScan access required.')
      const data = await get(rates + (action === 'bulk' ? 'rates.json' : 'best/savings.json'))
      if (action === 'savings') {
        check(data.product === 'SAVINGS' && Array.isArray(data.results))
        return normalize({ ...data, rates:data.results.map(r => ({...r,product:data.product,customer:data.customer})) })
      }
      const result = normalize(data)
      return result
    }
    if (action === 'schemes') {
      check(Number.isSafeInteger(offset) && offset >= 0 && offset <= 1000000, 'Invalid page.')
      const q = query.trim()
      const list = await get(funds + (q ? '/search?q=' + encodeURIComponent(q) : '?limit=21&offset=' + offset))
      check(Array.isArray(list))
      const page = q ? list.slice(offset) : list
      return { schemes: page.slice(0,20).map(({ schemeName, schemeCode }) => ({ schemeName, schemeCode })), more: page.length > 20 }
    }
    check(['latest','history'].includes(action) && /^\d{1,10}$/.test(String(code)), 'Choose a valid scheme code.')
    if (action === 'history') check(date(start) && date(end) && start <= end, 'Enter a valid start and end date.')
    const url = funds + '/' + code + (action === 'latest' ? '/latest' : '?startDate=' + start + '&endDate=' + end)
    const result = await get(url)
    check(result.status === 'SUCCESS' && Array.isArray(result.data) && String(result.meta?.scheme_code) === String(code), 'No scheme data found.')
    return { meta: result.meta, data: result.data.filter(row => row && Number.isFinite(Number(row.nav)) && Number(row.nav) > 0 && date(row.date?.split('-').reverse().join('-'))), url }
  }
}

export const market = createMarket()
export async function marketResponse(req) {
  try {
    let body = ''
    for await (const chunk of req) {
      body += chunk
      check(body.length <= 2048, 'Request too long.')
    }
    const input = JSON.parse(body)
    if (input.action === 'voice') return await publishedData(input,market)
    return await market(input)
  } catch (e) {
    return { error: e instanceof LookupError ? e.message : 'Unable to fetch data. Check the connection and try again.' }
  }
}
import { publishedData } from './market-tool.mjs'
