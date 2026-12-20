import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Mic, Square, Send, Volume2 } from 'lucide-react'
import { LiveVoice } from '../LiveVoice'
import { questions } from './Questions'
import './talk.css'

type Recognition = {
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult(event: {results: {transcript:string}[][]}): void
  onerror(): void
  onend(): void
}
const browser = window as Window & {
  SpeechRecognition?: new () => Recognition
  webkitSpeechRecognition?: new () => Recognition
}
const Speech = browser.SpeechRecognition ?? browser.webkitSpeechRecognition
const topics = [/fall|drop|loss|lose|risk|down|safe/i, /time|cash|withdraw|redeem|sell|bank|how long/i, /grow|return|rise|profit|increase/i, /where|pool|fund|unit|invest/i]
const greeting = 'Hi, I’m Bharosa. Ask me where your money goes, how a fund grows, what happens if it falls, or when you can get your cash.'

export function Talk() {
  const [live, setLive] = useState(false)
  const [lines, setLines] = useState([{user:false, text:greeting}])
  useEffect(() => {
    const controller = new AbortController()
    fetch('/config', {method:'POST', signal:controller.signal})
      .then(response => response.ok ? response.json() : null)
      .then(config => {
        if (config?.live && !controller.signal.aborted) {
          setLive(true)
          setLines([])
        }
      }).catch(() => {})
    return () => controller.abort()
  }, [])
  const [input, setInput] = useState('')
  const [active, setActive] = useState(false)
  const [notice, setNotice] = useState('')
  const mic = useRef<Recognition | null>(null)
  const log = useRef<HTMLDivElement>(null)
  useEffect(() => {
    document.title = 'Talk with Bharosa'
    return () => {
      mic.current?.abort()
      window.speechSynthesis?.cancel()
    }
  }, [])
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [lines])

  function speak(text: string) {
    if (!window.speechSynthesis) return
    speechSynthesis.cancel()
    const voice = new SpeechSynthesisUtterance(text)
    voice.lang = 'en-IN'
    speechSynthesis.speak(voice)
  }
  function send(value: string) {
    const text = value.trim()
    if (!text) return
    const index = topics.findIndex(pattern => pattern.test(text))
    const reply = questions[index]?.fact ?? 'I can cover four fund basics. Try asking “What if the value falls?” or choose a question below.'
    setLines(old => [...old, {user:true,text}, {user:false,text:reply}])
    setInput('')
    setNotice('')
    speak(reply)
  }
  function listen() {
    if (!Speech) return
    if (active) return mic.current?.stop()
    window.speechSynthesis?.cancel()
    const rec = mic.current = new Speech()
    rec.lang = 'en-IN'
    setNotice('')
    setActive(true)
    rec.onresult = event => send(event.results[0][0].transcript)
    rec.onend = () => setActive(false)
    rec.onerror = () => {
      setActive(false)
      setNotice('Couldn’t hear you. Check microphone access or type below.')
    }
    try { rec.start() } catch { rec.onerror() }
  }
  return <main className="talk">
    <div className="talk-left">
      <a href="/"><ArrowLeft size={18}/> Back home</a>
      <div className="talk-center">
        <div className="brand"><i aria-hidden="true"/>Bharosa</div>
        <h1>Talk with Bharosa</h1>
        {live ? <LiveVoice onLine={(user,text) => setLines(old => [...old,{user,text}])}/> : <>
        <p>Practice mode · Four fund topics</p>
        {Speech && <button className="talk-mic" onClick={listen}>
          {active ? <><Square size={17}/> Stop listening</> : <><Mic size={19}/> Tap to talk</>}
        </button>}
        <small role="status">{active ? 'Listening…' : notice || (Speech ? 'Your browser may process speech online. Leave out personal details.' : 'Voice input is unavailable in this browser. Type a question instead.')}</small></>}
      </div>
    </div>
    <div className="talk-right">
      <h2>Transcript</h2>
      <div role="log" ref={log}>
        {live && !lines.length && <p>Start a call to see your conversation here.</p>}
        {lines.map(({user,text:line},i) => <article data-user={user} key={i}>
          <strong>{user ? 'You' : 'Bharosa'}</strong>
          {!live && !user && 'speechSynthesis' in window && <button disabled={active} aria-label="Read aloud" onClick={() => speak(line)}><Volume2 size={16}/></button>}
          <p>{line}</p>
        </article>)}
      </div>
      {!live && <><div className="talk-options">{questions.map(q => <button disabled={active} key={q.title} onClick={() => send(q.title)}>{q.title}</button>)}</div>
      <form onSubmit={e => { e.preventDefault(); send(input) }}>
        <input disabled={active} aria-label="Your question" placeholder="Type a question…" value={input} onChange={e => setInput(e.target.value)}/>
        <button disabled={active || !input.trim()} aria-label="Send"><Send size={19}/></button>
      </form></>}
    </div>
  </main>
}
