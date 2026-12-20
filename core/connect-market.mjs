// Attach one additional independent client tool without replacing existing tool IDs.
import { guidance, marketTool } from './market-tool.mjs'
const { ELEVENLABS_API_KEY: key, ELEVENLABS_AGENT_ID: id } = process.env
if (!key || !/^agent_[a-zA-Z0-9]+$/.test(id)) throw Error('Check ElevenLabs configuration')
async function api(path,method='GET',data) {
  const res = await fetch('https://api.elevenlabs.io/v1/convai/'+path,{
    method, headers:{'xi-api-key':key,'content-type':'application/json'},
    body: data && JSON.stringify(data), redirect:'error', signal:AbortSignal.timeout(18000)
  })
  if (!res.ok) throw Error('ElevenLabs '+method+' failed: '+res.status)
  return res.json()
}
const path = 'agents/'+id
const agent = await api(path)
const old = agent.conversation_config.agent.prompt
if (!agent.platform_settings.auth.enable_auth || !old.tools.some(t=>t.name==='bharosa_practice')) throw Error('Expected private Bharosa agent')
if (!old.tools.some(t=>t.name===marketTool.name)) {
  const { expectsResponse, ...tool } = marketTool
  const { id:toolId } = await api('tools','POST',{tool_config:{...tool,expects_response:expectsResponse}})
  if (!toolId) throw Error('Missing client tool ID')
  const prompt = old.prompt.replace('Call bharosa_practice with sbi, slice or example before discussing numbers.', 'Use bharosa_practice with example only for fictional figures.')
  await api(path,'PATCH',{conversation_config:{agent:{prompt:{
    prompt:prompt+'\n'+guidance, tool_ids:[...old.tool_ids,toolId]
  }}}})
}
const verified = await api(path)
const names = verified.conversation_config.agent.prompt.tools.map(t=>t.name)
if (!verified.platform_settings.auth.enable_auth || !names.includes('bharosa_practice') || !names.includes('published_data')) throw Error('Check agent settings')
console.log('Verified private agent tools',names)
