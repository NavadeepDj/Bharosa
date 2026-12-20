import { useEffect, useRef, useState } from 'react'
import { Button } from './components/ui/button'

export function LiveVoice() {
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
      setStatus('Call ended')
      void call.current?.endSession()
      call.current = null
      return
    }
    setActive(true)
    setStatus('Connecting…')
    const current = () => turn === generation.current
    const finish = (message: string) => {
      if (!current()) return
      generation.current++
      setStatus(message)
      setActive(false)
      void call.current?.endSession()
      call.current = null
    }
    try {
      const { Conversation } = await import('@elevenlabs/client')
      const response = await fetch('/voice-session', { method: 'POST' })
      if (!response.ok) throw Error()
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
          bharosa_practice: async ({ exercise }) => {
            if (!current() || !['hold','sell','sbi','slice','example'].includes(exercise)) return 'Unavailable'
            const result = await fetch('/exercise/' + exercise, { method: 'POST' })
            return result.ok ? await result.text() : 'Unavailable'
          }
        },
        onModeChange: ({ mode }) => { if (current()) setStatus(mode === 'speaking' ? 'Bharosa is speaking' : 'Listening…') },
        onDisconnect: () => finish('Call ended'),
      })
      if (current()) call.current = session
      else await session.endSession()
    } catch { finish('Could not connect. Check microphone permission and the agent setup.') }
  }
  return <div className="mt-5">
    <p className="mb-2 text-sm">Live AI voice sends audio to ElevenLabs. Use fictional details only.</p>
    <Button onClick={toggle}>{active ? 'End voice call' : 'Start voice conversation'}</Button>
    <p role="status">{status}</p>
  </div>
}
