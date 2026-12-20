import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createMarket } from './market.mjs'
import { publishedData } from './market-tool.mjs'

const bank = {id:'demo',name:'Demo Bank'}
const row = { bankId:'demo',product:'FD',customer:'GENERAL',ratePercent:5,
  tenure:{minDays:10,maxDays:20},amount:{minAmount:500,maxAmount:5000,maxInclusive:false},
  source:{effectiveDate:'',checkedAt:'2026-01-01',url:'https://example.org'} }
test('coverage, bank allowlist, cache and slab boundaries',async()=>{
  let calls=0,time=0
  const lookup=createMarket({key:'fake',now:()=>time,request:async(url,options)=>{
    calls++
    assert.equal(options.headers['X-API-Key'],'fake')
    return Response.json(url.endsWith('/banks.json') ? {banks:[bank]} :
      {rates:[row,{...row,customer:'SENIOR',ratePercent:6},{...row,product:'RD'},{...row,product:'SAVINGS'}]})
  }})
  const args={kind:'FD',query:'Demo Bank',days:20}
  const result = await publishedData(args,lookup)
  assert.deepEqual(result.rows.map(r=>r.ratePercent),[5,6])
  assert.equal(result.rows[0].amount.maxInclusive,false)
  assert.equal(result.rows[0].effective,null)
  assert.equal((await publishedData({...args,days:21},lookup)).count,0)
  assert.equal((await publishedData({...args,kind:'SAVINGS'},lookup)).count,1)
  await assert.rejects(lookup({action:'bank',bankId:'../rates'}))
  assert.equal(calls,2)
  time+=900001
  await lookup({action:'banks'})
  assert.equal(calls,3)
})
test('commercial feeds use separate schemas and exclude other products',async()=>{
  const lookup=createMarket({key:'fake',request:async url=>Response.json(url.endsWith('rates.json') ?
    {rates:[row,{...row,product:'RD'}]} : {results:[row],product:'SAVINGS',customer:'GENERAL'})})
  assert.equal((await lookup({action:'bulk'})).rows.length,1)
  assert.equal((await lookup({action:'savings'})).rows[0].product,'SAVINGS')
})
test('NAV pagination, dates, voice sampling and credentials isolation',async()=>{
  const lookup=createMarket({key:'fake',request:async(url,options)=>{
    assert.deepEqual(options.headers,{})
    assert.ok(url.startsWith('https://api.mfapi.in/mf'))
    if (url.includes('limit=21')) return Response.json(Array(21).fill({schemeCode:123,schemeName:'Test'}))
    return Response.json({status:'SUCCESS',meta:{scheme_code:123},data:Array(6).fill({date:'01-01-2023',nav:'10'})})
  }})
  assert.equal((await lookup({action:'schemes'})).more,true)
  const history={kind:'history',query:'123',start:'2023-01-01',end:'2023-12-31'}
  assert.equal((await publishedData(history,lookup)).samples.length,2)
  await assert.rejects(publishedData({...history,start:'2023-02-30'},lookup))
})
test('denied requests are retried and never return secrets',async()=>{
  let calls=0
  const lookup=createMarket({request:async()=>new Response('private',{status:++calls===1?401:429})})
  await assert.rejects(lookup({action:'banks'}),/access denied/)
  await assert.rejects(lookup({action:'banks'}),/limit reached/)
})
