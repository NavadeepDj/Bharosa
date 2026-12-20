import { useState, useEffect } from 'react'
import './market.css'

type Bank = { id:string; name:string; shortName?:string }
type Row = {
  product:string; ratePercent:number; customer:string; checked?:string; effective?:string; url?:string
  tenure?:{ minDays:number; maxDays:number|null; label?:string }
  amount?:{ minAmount:number; maxAmount:number|null; minInclusive?:boolean; maxInclusive?:boolean; label?:string }
  callable?:boolean; payoutBasis?:string
}
type Directory = { banks:Bank[]; open:boolean; updated:string }
type Rates = { rows:Row[]; updated:string; stale:boolean }
type Scheme = { schemeName:string; schemeCode:number }
type Nav = { meta:{scheme_name:string; scheme_category:string}; data:{date:string; nav:string}[]; url:string }

function useData<T>(params:object|null) {
  const body = params && JSON.stringify(params)
  const [response,set] = useState<{body:string; value?:T; error?:string}>()
  const [retry, refresh] = useState(0)
  useEffect(() => {
    if (!body) return
    const controller = new AbortController()
    fetch('/market',{method:'POST',body,signal:controller.signal,headers:{'Content-Type':'application/json'}})
      .then(async r => {
        if (!r.ok) throw Error()
        const data = await r.json()
        if (!controller.signal.aborted) set({body,value:data.error ? undefined : data,error:data.error})
      }).catch(() => {
        if (!controller.signal.aborted) set({body,error:'Couldn’t reach the rate service. Use the Bharosa server on port 8787.'})
      })
    return () => controller.abort()
  },[body,retry])
  const result = response?.body === body ? response : undefined
  const status = !body || result?.value ? null : result?.error
    ? <p role="alert">{result.error} <button onClick={()=>{set(undefined);refresh(retry+1)}}>Retry</button></p>
    : <p role="status">Checking published data…</p>
  return [result?.value,status] as const
}

function band(a:Row['amount']) {
  if (!a) return 'Slab unavailable'
  const min = a.minAmount == null ? 'Minimum unknown' : (a.minInclusive === false ? 'Above ' : 'From ') + '₹' + a.minAmount.toLocaleString('en-IN')
  const max = a.maxAmount == null ? 'No upper limit listed' : (a.maxInclusive === false ? 'below ' : 'to ') + '₹' + a.maxAmount.toLocaleString('en-IN')
  return a.label ? a.label + ' · ' + min + ' · ' + max : min + ' · ' + max
}

function BankPanel({bank,product,days}:{bank:Bank;product:string;days:string}) {
  const [data,status] = useData<Rates>({action:'bank',bankId:bank.id,product,days:days ? Number(days) : null})
  return <article>
    <h3>{bank.name}</h3>{status}
    {data && <>
      <small>Updated {data.updated?.slice(0,10) || 'date unavailable'} · {data.rows.length} records {data.stale && '· Check for outdated rates'}</small>
      {!data.rows.length && <p>No matching published rates in this feed. Check coverage and tenure.</p>}
      <div className="rateRows" tabIndex={0} aria-label={bank.name+' rates'}>
      {data.rows.map((row,i)=><div key={i}>
        <strong>{row.ratePercent}% p.a.</strong> · {row.customer?.replaceAll('_',' ').toLowerCase() || 'category unknown'}
        {product==='FD' && <p>{row.tenure?.label || 'Term'} · {row.tenure?.minDays ?? '?'} to {row.tenure?.maxDays ?? 'open'} days</p>}
        <p>{band(row.amount)}</p>
        <small>{row.callable===false && 'No early withdrawal · '}{row.payoutBasis?.replaceAll('_',' ')}</small>
        <small>Effective {row.effective || 'date unavailable'} · Checked {row.checked || 'date unavailable'}</small>
        {row.url && <a href={row.url} target="_blank" rel="noreferrer">Bank source ↗</a>}
      </div>)}
      </div>
    </>}
  </article>
}

function Banks({product}:{product:string}) {
  const [data,status] = useData<Directory>({action:'banks'})
  const [query,search] = useState('')
  const [days,term] = useState('')
  const [selected,select] = useState<Bank[]>([])
  const matches = data?.banks.filter(b=>[b.name,b.id,b.shortName].join(' ').toLowerCase().includes(query.trim().toLowerCase())) || []
  return <>
    <p>Published annual rates · <a href="https://ratescan.in/" target="_blank" rel="noreferrer">Data: RateScan.in</a></p>
    {status}
    {data && <>
      <p>{data.banks.length} institutions in this feed. {data.open && 'Open access covers public-sector FDs. Savings and wider coverage require a commercial key.'}</p>
      <div className="rateControls">
        <label>Search banks<input type="search" value={query} placeholder="Name or initials" onChange={e=>search(e.target.value)}/></label>
        {product==='FD' && <label>Tenure in days<input type="number" min="1" placeholder="Any tenure" value={days} onChange={e=>term(e.target.value)}/></label>}
      </div>
      <p>Choose up to two banks to compare. Check that terms and deposit amounts match.</p>
      <div className="bankList">
        {matches.map(b=><button key={b.id} disabled={selected.length>=2 || selected.some(s=>s.id===b.id)}
          onClick={()=>{select([...selected,b]);search('')}}>{b.name}</button>)}
        {!matches.length && <p>No matching bank in this directory.</p>}
      </div>
      <div className="bankPanels">{selected.map(bank=><div key={bank.id}>
        <button onClick={()=>select(selected.filter(b=>bank.id!==b.id))}>Remove {bank.shortName || bank.name} ×</button>
        <BankPanel bank={bank} product={product} days={product==='FD'?days:''}/>
      </div>)}</div>
    </>}
  </>
}

function Details({scheme}:{scheme:Scheme}) {
  const [range,setRange] = useState<{start:string;end:string}>()
  const [result,status] = useData<Nav>({action:range?'history':'latest', code:scheme.schemeCode,...range})
  return <article>
    <h3>{scheme.schemeName}</h3><p>Scheme {scheme.schemeCode} · {result?.meta.scheme_category}</p>
    <form className="rateControls" onSubmit={e=>{
      e.preventDefault()
      const f = new FormData(e.currentTarget)
      setRange({start:String(f.get('start')),end:String(f.get('end'))})
    }}>
      <label>From<input type="date" name="start" required/></label>
      <label>To<input type="date" name="end" required/></label>
      <button>Show history</button><button type="reset" onClick={()=>setRange(undefined)}>Latest NAV</button>
    </form>
    {status}
    {result && <>
      <a href={result.url} target="_blank" rel="noreferrer">MFapi source ↗</a>
      <div className="rateRows" tabIndex={0}>{result.data.map(r=><div key={r.date}>{r.date} · <strong>₹{r.nav}</strong> per unit</div>)}</div>
      {!result.data.length && <p>No published values for this period.</p>}
    </>}
  </article>
}

function Funds(){
  const [query,setQuery] = useState('')
  const [offset,page] = useState(0)
  const [selected,select] = useState<Scheme>()
  const [data,status] = useData<{schemes:Scheme[];more:boolean}>({action:'schemes',query,offset})
  return <>
    <p>NAV is the published value of one unit on a date. It doesn’t tell you how much a fund will earn. Listings may include inactive plans.</p>
    <form className="rateControls" onSubmit={e=>{
      e.preventDefault();setQuery(String(new FormData(e.currentTarget).get('q')).trim());page(0);select(undefined)
    }}>
      <label>Scheme or fund house<input name="q" type="search" maxLength={100} placeholder="e.g. HDFC"/></label>
      <button>Search schemes</button>
    </form>
    {status}
    {data && <>
      <div className="bankList" key={query+offset}>{data.schemes.map(s=><button key={s.schemeCode} aria-pressed={selected?.schemeCode===s.schemeCode} onClick={()=>select(s)}>{s.schemeName} · {s.schemeCode}</button>)}</div>
      {!data.schemes.length && <p>No schemes found.</p>}
      <div className="rateControls"><button disabled={!offset} onClick={()=>{page(offset-20);select(undefined)}}>Previous</button>
        Page {offset/20+1}<button disabled={!data.more} onClick={()=>{page(offset+20);select(undefined)}}>Next</button></div>
    </>}
    {selected && <Details key={selected.schemeCode} scheme={selected}/>}
  </>
}

export function Market(){
  const [tab,set] = useState('FD')
  const [opened,open] = useState(false)
  return <section id="rates" className="market"><div>
    <p className="eyebrow">Published data · Separate from practice</p>
    <h2>Check the <em>numbers.</em></h2>
    <p>Look up bank terms or a fund’s reported unit value. Data may be cached for 15 minutes.</p>
    <div className="rateControls">{[['FD','Fixed deposits'],['SAVINGS','Savings accounts'],['MF','Mutual funds']].map(([key,label])=>
      <button key={key} aria-pressed={opened && tab===key} onClick={()=>{set(key);open(true)}}>{label}</button>)}</div>
    {opened && (tab==='MF'?<Funds/>:<Banks product={tab}/>)}
  </div></section>
}
