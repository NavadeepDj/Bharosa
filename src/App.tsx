import { Market } from './Market'
import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  ArrowLeft,
  Wallet,
  TrendingDown,
  TrendingUp,
  Clock3,
  Menu,
  X,
  MousePointerClick,
  MessagesSquare,
  Split,
} from 'lucide-react'
import { Questions } from './components/Questions'
import { BharosaRehearsal } from '@/components/BharosaRehearsal'
import {
  HowFundsWorkDialog,
  SavingsComparisonDialog,
} from '@/components/EducationSheets'
import { SavingsVsFundExplorer } from '@/components/SavingsVsFundExplorer'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { REPO_QUOTES, THREE_CASES } from '@/data/repo-quotes'

const scenes = [
  {
    title: 'Starting value',
    amount: '₹500',
    caption: 'What could ₹500 be worth in two days?',
    icon: Wallet,
  },
  {
    title: 'A loss of ₹100',
    amount: '₹400',
    caption: 'If a ₹500 bill were due, you’d be ₹100 short.',
    icon: TrendingDown,
  },
  {
    title: 'A gain of ₹50',
    amount: '₹550',
    caption: 'A different ending for the same two days.',
    icon: TrendingUp,
  },
]

function StoryPreview() {
  const [page, setPage] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const paused = hovered || focused

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setTimeout(() => setPage((page + 1) % scenes.length), 3000)
    return () => window.clearTimeout(timer)
  }, [page, paused])

  const { title, amount, caption, icon: Icon } = scenes[page]
  return (
    <figure
      className="preview"
      data-page={page}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      aria-label="Fictional ₹500 fund example with two alternative endings"
    >
      <div className="stage">
        <div className="vinyl" aria-hidden="true" />
        <div className="sleeve">
          <div className="sleeve-label">
            Story preview&ensp;/&ensp;₹500 <span className="barcode" />
          </div>
          <div className="print" key={page}>
            <div className="seal">
              <Icon strokeWidth={1.55} />
            </div>
            <strong>{amount}</strong>
            <div className="sleeve-label">
              {title}
              <span>{['Start', 'Ending A', 'Ending B'][page]}</span>
            </div>
          </div>
        </div>
      </div>
      <figcaption>
        <button
          aria-label="Previous preview"
          onClick={() => setPage((page + 2) % 3)}
        >
          <ArrowLeft size={19} />
        </button>
        <span aria-live={paused ? "polite" : "off"}>
          <b>0{page + 1} / 03</b> {caption}
        </span>
        <button
          aria-label="Next preview"
          onClick={() => setPage((page + 1) % 3)}
        >
          <ArrowRight size={19} />
        </button>
      </figcaption>
    </figure>
  )
}

import { Talk } from "./components/Talk"
export function App() {
  return location.pathname === "/talk" ? <Talk /> : <Home />
}
function Home() {
  const [coach, setCoach] = useState(false)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    fetch('/config', { method: 'POST', signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(config => { setCoach(config?.model === true); setLive(config?.live === true) })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  const [howFundsOpen, setHowFundsOpen] = useState(false)
  const [savingsSheetOpen, setSavingsSheetOpen] = useState(false)
  const [activeCaseId, setActiveCaseId] = useState<'A' | 'B' | 'C'>('A')

  const [about, setAbout] = useState(false)
  const [menu, setMenu] = useState(false)
  const activeCase =
    THREE_CASES.find((item) => item.id === activeCaseId) ?? THREE_CASES[0]

  return (
    <div>
      <header className="mast">
        <div className="wrap">
          <a className="brand" href="#" onClick={() => setMenu(false)}>
            <i aria-hidden="true" />
            Bharosa
          </a>
          <nav
            id="links"
            className={menu ? 'open' : ''}
            onClick={() => setMenu(false)}
          >
            <a href="/talk">Talk with Bharosa</a>
            <a href="#questions">Explore</a>
            <a href="#rehearsal">Practice</a>
            <a href="#comparison">Savings vs. funds</a>
            <a href="#rates">Bank rates &amp; NAV</a>
            <a href="#about" onClick={() => setAbout(true)}>
              About Bharosa
            </a>
          </nav>
          <Button
            variant="outline"
            onClick={() => {
              setMenu(false)
              setHowFundsOpen(true)
            }}
          >
            <BookOpen size={18} />
            Fund basics
          </Button>
          <button
            className="menu"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            aria-controls="links"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <section className="hero wrap">
          <div className="intro">
            <p className="kicker">
              <i /> Practice with fictional money
            </p>
            <h1>
              What worries
              <br />
              you about
              <br />
              <em>investing?</em>
            </h1>
            <p className="summary">
              {coach
                ? 'Ask the AI coach a fictional question or try a self-guided story with pretend money.'
                : 'Start with a question or try a decision with pretend money. You can stop at any time.'}
            </p>
            {live && <a className="underline" href="/talk">Start a live voice conversation</a>}
            <div className="actions">
              <Button asChild size="lg">
                <a href={coach ? '/coach' : '#questions'}>
                  {coach ? 'Talk to Bharosa' : 'Explore a question'}{' '}
                  <ArrowRight size={19} />
                </a>
              </Button>
              <a href="#rehearsal">Try a short story</a>
            </div>
            <small>
              <Clock3 size={16} /> {coach ? 'AI coach' : 'Self-guided'} · No
              sign-up · No money moves
            </small>
          </div>
          <Questions />
          <StoryPreview />
        </section>
        <section className="practice">
          <div className="wrap story">
            <div>
              <p className="eyebrow">01 / Self-guided story · 2 min</p>
              <h2>
                One choice,
                <br />
                <em>two endings.</em>
              </h2>
              <p className="mt-5 max-w-sm text-lg">
                Meera needs ₹10,000 for a course in 30 days. Her fund drops to
                ₹8,200 halfway through.
              </p>
              <ul>
                <li>
                  <MousePointerClick />
                  Decide whether to hold or sell.
                </li>
                <li>
                  <MessagesSquare />
                  Share your reason or skip ahead.
                </li>
                <li>
                  <Split />
                  See how much Meera has on the due date.
                </li>
              </ul>
            </div>
            <div id="rehearsal">
              <BharosaRehearsal
                onOpenHowFundsWork={() => setHowFundsOpen(true)}
                onOpenSavingsSheet={() => setSavingsSheetOpen(true)}
              />
            </div>
          </div>
        </section>
        {/* Savings vs Mutual Funds: Honest Comparison */}
        <section
          id="comparison"
          className="border-y border-[#c9c6ba] bg-[#f1eee4] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
            <div className="max-w-2xl space-y-3">
              <p className="eyebrow">02 / Comparison</p>
              <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#151612] sm:text-4xl">
                Savings or <em>mutual funds?</em>
              </h2>
              <p className="text-base leading-relaxed text-[#414139]">
                Change the amount and time frame to compare fictional savings
                interest with two possible fund outcomes.
              </p>
            </div>

            <SavingsVsFundExplorer />
          </div>
        </section>

        <Market />
        <div className="aboutBar wrap" id="about">
          <button
            aria-expanded={about}
            aria-controls="background"
            onClick={() => setAbout(!about)}
          >
            About Bharosa <span>{about ? '−' : '+'}</span>
          </button>
        </div>
        <div id="background" hidden={!about}>
          <section
            id="cases"
            data-learner={activeCaseId}
            className="border-y border-[#c9c6ba] bg-[#f1eee4] py-16 sm:py-20"
          >
            <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
              <div className="max-w-2xl space-y-2.5">
                <p className="eyebrow">03 / Learner stories</p>
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#151612] sm:text-4xl">
                  Three ways to <em>think it through.</em>
                </h2>
                <p className="text-base text-[#414139]">
                  Choose a learner to see how their reasoning changes the next
                  question.
                </p>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Select a fictional learner case"
              >
                {THREE_CASES.map((item) => (
                  <Button
                    key={item.id}
                    type="button"
                    data-active={activeCaseId === item.id}
                    aria-pressed={activeCaseId === item.id}
                    variant={activeCaseId === item.id ? 'default' : 'outline'}
                    onClick={() => setActiveCaseId(item.id)}
                  >
                    {item.name}
                  </Button>
                ))}
              </div>

              <div
                data-note=""
                key={activeCase.id}
                className="bharosa-step-enter rounded-2xl border border-[#c9c6ba] bg-[#faf8f0] p-6"
              >
                <div className="grid gap-6 md:grid-cols-12 md:items-center">
                  <div className="space-y-2 md:col-span-5">
                    <div className="flex items-center gap-2">
                      <h3 className="font-serif text-2xl font-semibold text-[#151612]">
                        {activeCase.name}
                      </h3>
                      <Badge variant="secondary">{activeCase.choice}</Badge>
                    </div>
                    <p className="text-sm font-medium text-[#54544b]">
                      {activeCase.belief}
                    </p>
                    <p className="rounded-lg border border-[#c9c6ba] bg-[#f1eee4] p-3.5 text-sm font-medium text-[#151612]">
                      {activeCase.quote}
                    </p>
                  </div>
                  <div className="space-y-3 md:col-span-7">
                    <div className="rounded-lg border border-[#c9c6ba] bg-[#f1eee4] p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#151612]">
                        Targeted follow-up
                      </p>
                      <p className="mt-1 text-base font-medium text-[#151612]">
                        {activeCase.followUp}
                      </p>
                    </div>
                    <p className="text-sm text-[#414139]">
                      {activeCase.lesson}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Evidence & Regulatory Boundaries */}
          <section
            id="evidence"
            className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
          >
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <p className="eyebrow">04 / Research</p>
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#151612]">
                  Behind the <em>story.</em>
                </h2>
                <blockquote className="rounded-xl border border-[#c9c6ba] bg-[#f1eee4] p-5 font-serif text-lg leading-relaxed text-[#151612]">
                  “{REPO_QUOTES.sebiSurvey}”
                </blockquote>
                <p className="text-sm leading-relaxed text-[#414139]">
                  {REPO_QUOTES.sebiDetail}
                </p>
                <p className="text-sm leading-relaxed text-[#414139]">
                  {REPO_QUOTES.psychologyAnchor}
                </p>
              </div>

              <div className="lg:col-span-5">
                <Card className="bg-[#faf8f0]">
                  <CardHeader>
                    <CardTitle className="text-lg text-[#151612]">
                      Regulatory & trust boundaries
                    </CardTitle>
                    <CardDescription>
                      Educational rehearsal only — not investment advice.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2.5 text-sm text-[#414139]">
                    <p>
                      • No fund recommendations, rankings, or return promises.
                    </p>
                    <p>• No real orders, KYC, or external broker redirects.</p>
                    <p>• No claims of SEBI approval; fictional units only.</p>
                    <p>
                      • Exiting or preferring an FD is always treated as a
                      valid, informed choice.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-[#c9c6ba] bg-[#f1eee4] py-8">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 text-xs text-[#54544b] sm:flex-row sm:items-center sm:px-6">
          <p>
            <strong className="text-[#151612]">Bharosa</strong> · Paytm Build
            for India AI Hackathon · Investments & Wealth · Team IDK
          </p>
          <p>
            Practice • fictional money · All scenarios and rupee figures are
            made-up examples.
          </p>
        </div>
      </footer>

      <HowFundsWorkDialog open={howFundsOpen} onOpenChange={setHowFundsOpen} />
      <SavingsComparisonDialog
        open={savingsSheetOpen}
        onOpenChange={setSavingsSheetOpen}
      />
    </div>
  )
}

export default App
