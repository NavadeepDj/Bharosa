import { useEffect, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { LiveVoice } from '../LiveVoice'
import './talk.css'

export function Talk() {
  const [lines, setLines] = useState<{user:boolean, text:string}[]>([])
  const [active, setActive] = useState(false)
  const expanded = active || lines.length > 0
  const log = useRef<HTMLDivElement>(null)
  useEffect(() => {
    document.title = 'Talk with Bharosa'
  }, [])
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [lines])

  return <main className="talk" data-expanded={expanded}>
    <div className="talk-left">
      <a href="/"><ArrowLeft size={18}/> Back home</a>
      <div className="talk-center">
        <div className="brand"><i aria-hidden="true"/>Bharosa</div>
        <h1>Talk with Bharosa</h1>
        <LiveVoice onActive={setActive} onLine={(user,text) => setLines(old => [...old,{user,text}])}/>
      </div>
    </div>
    <div className="talk-right" aria-hidden={!expanded}>
      <h2>Transcript</h2>
      <div role="log" ref={log}>
        {!lines.length && <p>Your conversation will appear here.</p>}
        {lines.map(({user,text},i) => <article data-user={user} key={i}>
          <strong>{user ? 'You' : 'Bharosa'}</strong>
          <p>{text}</p>
        </article>)}
      </div>
    </div>
  </main>
}
