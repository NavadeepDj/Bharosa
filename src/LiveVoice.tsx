import { useEffect, useRef, useState } from 'react'
import { Mic, PhoneOff } from 'lucide-react'

export function LiveVoice({ onLine, onActive }: { onActive: (active: boolean) => void, onLine: (user: boolean, text: string) => void }) {
  const [status, setStatus] = useState('')
  const [active, setActive] = useState(false)
  const call = useRef<{endSession: () => Promise<void>} | null>(null)
  const generation = useRef(0)
  useEffect(() => {
    function stop() {
      generation.current++
      void call.current?.endSession()
      call.current = null
    }
    window.addEventListener('pagehide', stop)
    return () => { window.removeEventListener('pagehide', stop); stop() }
  }, [])
  async function toggle() {
    const turn = ++generation.current
    if (active) {
      setActive(false)
      onActive(false)
      setStatus('Call ended')
      void call.current?.endSession()
      call.current = null
      return
    }
    setActive(true)
    onActive(true)
    setStatus('Connecting…')
    const current = () => turn === generation.current
    const finish = (message: string) => {
      if (!current()) return
      generation.current++
      setStatus(message)
      setActive(false)
      onActive(false)
      void call.current?.endSession()
      call.current = null
    }
    try {
      const config = await fetch('/config', { method: 'POST' })
      if (!config.ok || !(await config.json()).live) {
        finish('Live voice is unavailable. Check the server’s ElevenLabs configuration.')
        return
      }
      if (!current()) return
      const { Conversation } = await import('@elevenlabs/client')
      if (!current()) return
      const response = await fetch('/voice-session', { method: 'POST' })
      if (!response.ok) {
        const { error } = await response.json().catch(() => ({}))
        finish(error === 'agent_unavailable' ? 'Agent not found. Check the agent ID and ElevenLabs workspace, then restart the server.'
          : error === 'agent_access' ? 'ElevenLabs denied access. Check the server key and agent permissions.'
          : error === 'agent_limit' ? 'Voice request limit reached. Please try again later.'
          : 'Could not start a voice session. Check the server connection to ElevenLabs.')
        return
      }
      const { signedUrl } = await response.json()
      if (!current()) return
      const session = await Conversation.startSession({
        signedUrl, connectionType: 'websocket',
        clientTools: {
          published_data: async ({kind, query, days, start, end}) => {
            if (!current()) return 'Unavailable'
            const response = await fetch('/market', {method:'POST',
              body:JSON.stringify({action:'voice',kind,query,days,start,end})})
            return response.ok ? await response.text() : 'Unavailable'
          },
          bharosa_practice: async ({ exercise, amount, years, rate, focus }) => {
            if (!current() || !['hold','sell','sbi','slice','example'].includes(exercise)) return 'Unavailable'
            const body = JSON.stringify({
              focus,
              ...(typeof amount === 'number' ? { amount } : {}),
              ...(typeof years === 'number' ? { years } : {}),
              ...(typeof rate === 'number' && exercise === 'example' ? { rate } : {})
            })
            const result = await fetch('/exercise/' + exercise, { method: 'POST', body })
            return result.ok ? await result.text() : 'Unavailable'
          }
        },
        onMessage: ({source, message}) => { if (current() && message.trim()) onLine(source === 'user', message) },
        onModeChange: ({ mode }) => { if (current()) setStatus(mode === 'speaking' ? 'Bharosa is speaking' : 'Listening…') },
        onError: () => finish('Voice connection interrupted. Start a new conversation to retry.'),
        onDisconnect: () => finish('Call ended'),
      })
      if (current()) call.current = session
      else await session.endSession()
    } catch { finish('Could not connect. Check microphone permission and the agent setup.') }
  }
  return <div className="mt-5">
    <p className="mb-2 text-sm">Speak naturally after connecting. Your microphone stays on until the call ends. Audio goes to ElevenLabs. Use fictional details only.</p>
    <button className="talk-mic" onClick={toggle}>
      {active ? <><PhoneOff size={18}/> End conversation</> : <><Mic size={18}/> Start conversation</>}
    </button>
    <p role="status">{status}</p>
  </div>
}
