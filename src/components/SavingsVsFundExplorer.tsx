import { useState } from 'react'
import { ArrowDownRight, CalendarClock, Check, Sparkles } from 'lucide-react'
import { AnimatedRupee } from '@/components/AnimatedRupee'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { REPO_QUOTES } from '@/data/repo-quotes'

const AMOUNT_PRESETS = [5000, 10000, 25000, 50000] as const

type HorizonMode = '30d' | '3y'

export function SavingsVsFundExplorer() {
  const [amount, setAmount] = useState<number>(10000)
  const [horizon, setHorizon] = useState<HorizonMode>('30d')

  const days = horizon === '30d' ? 30 : 365 * 3
  const savingsInterest = Math.round(amount * 0.03 * (days / 365) * 100) / 100
  const savingsTotal = Math.round((amount + savingsInterest) * 100) / 100

  const reboundExample = Math.round(amount * 0.95)
  const fallExample = Math.round(amount * 0.76)

  return (
    <div className="space-y-6">
      {/* Interactive Fintech Controls */}
      <div className="rounded-2xl border border-[#c9c6ba] bg-[#f1eee4] p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-[#151612]">
                Choose a fictional amount:
              </span>
              <span className="font-serif text-xl font-semibold text-[#151612] tabular-nums">
                <AnimatedRupee value={amount} />
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {AMOUNT_PRESETS.map((preset) => (
                <Button
                  key={preset}
                  aria-pressed={amount === preset}
                  type="button"
                  variant={amount === preset ? 'default' : 'outline'}
                  onClick={() => setAmount(preset)}
                  className="tabular-nums"
                >
                  ₹{preset.toLocaleString('en-IN')}
                </Button>
              ))}
            </div>
            <div className="pt-1">
              <input
                type="range"
                min={5000}
                max={50000}
                step={1000}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                aria-label="Fictional amount slider"
                className="h-2 w-full max-w-md cursor-pointer appearance-none rounded-full bg-[#c9c6ba] accent-[#151612]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-semibold text-[#151612]">
              When is the money needed?
            </span>
            <div className="inline-flex rounded-xl border border-[#c9c6ba] bg-[#faf8f0] p-1">
              <button
                type="button"
                aria-pressed={horizon === '30d'}
                onClick={() => setHorizon('30d')}
                className={`min-h-[48px] rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer ${
                  horizon === '30d'
                    ? 'bg-[#151612] text-[#f1eee4]'
                    : 'text-[#54544b] hover:text-[#151612]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="h-4 w-4" />
                  30 days (Bill due)
                </span>
              </button>
              <button
                type="button"
                aria-pressed={horizon === '3y'}
                onClick={() => setHorizon('3y')}
                className={`min-h-[48px] rounded-lg px-4 text-sm font-semibold transition-colors cursor-pointer ${
                  horizon === '3y'
                    ? 'bg-[#151612] text-[#f1eee4]'
                    : 'text-[#54544b] hover:text-[#151612]'
                }`}
              >
                3+ years (Long-term)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Animated Comparison */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Savings Baseline */}
        <Card className="bharosa-card-lift border-[#c9c6ba] bg-[#f1eee4]">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xl text-[#151612]">
                Fictional {horizon === '30d' ? '30-day' : '3-year'} savings
                baseline
              </CardTitle>
              <Badge variant="secondary">3% p.a. simple interest</Badge>
            </div>
            <CardDescription>
              Labelled separately from market endings — not an FD quote.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-[#c9c6ba] bg-[#faf8f0] p-4">
              <p className="text-xs font-medium text-[#54544b]">
                Fictional simple-interest formula
              </p>
              <p className="mt-1 font-mono text-sm text-[#151612] tabular-nums">
                ₹{amount.toLocaleString('en-IN')} × 0.03 × {days} / 365 ={' '}
                <AnimatedRupee value={savingsInterest} decimals={2} />
              </p>
              <div className="mt-3 flex items-baseline justify-between border-t border-[#c9c6ba] pt-3">
                <span className="text-sm text-[#54544b]">
                  {horizon === '30d' ? 'Day 30' : 'Year 3'} fictional total
                </span>
                <span className="text-2xl font-bold text-[#151612] tabular-nums">
                  <AnimatedRupee value={savingsTotal} decimals={2} />
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e8e5d9]">
                <div
                  className="bharosa-meter-fill h-full w-full rounded-full bg-[#151612]"
                  style={{ transform: 'scaleX(1)' }}
                />
              </div>
            </div>

            <ul className="space-y-2 text-sm text-[#414139]">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#151612]" />
                <span>
                  {horizon === '30d'
                    ? `Covers a known ₹${amount.toLocaleString('en-IN')} bill next month with principal certainty.`
                    : 'Principal stays predictable on any chosen date.'}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowDownRight className="mt-0.5 h-4 w-4 shrink-0 text-[#793518]" />
                <span>
                  {horizon === '30d'
                    ? `Gains ₹${savingsInterest.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} in 30 days—leaving long-term money idle.`
                    : `Only adds ₹${savingsInterest.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} over 3 years at 3% simple interest, which can trail inflation.`}
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>

        {/* Mutual Fund Perspective */}
        <Card className="bharosa-card-lift border-[#c9c6ba] bg-[#faf8f0]">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-xl text-[#151612]">
                Why would anyone consider a fund?
              </CardTitle>
              <Badge variant="secondary">Longer-term growth tool</Badge>
            </div>
            <CardDescription>
              Pools money to buy company shares — no guaranteed return.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <blockquote className="rounded-lg border border-[#c9c6ba] bg-[#f1eee4] p-4 text-sm leading-relaxed text-[#151612]">
              “{REPO_QUOTES.whyConsiderFund}”
            </blockquote>

            {horizon === '30d' ? (
              <div className="rounded-lg border border-[#e9ad91] bg-[#ffe2cd]/60 p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#793518]">
                  Short-term bill warning (Meera-style bad month)
                </p>
                <p className="text-sm text-[#151612] tabular-nums">
                  On a fixed 30-day due date,{' '}
                  <strong>₹{amount.toLocaleString('en-IN')}</strong> could dip
                  to{' '}
                  <strong>
                    <AnimatedRupee value={reboundExample} />
                  </strong>{' '}
                  or{' '}
                  <strong>
                    <AnimatedRupee value={fallExample} />
                  </strong>{' '}
                  — leaving your bill short.
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-[#c9c6ba] bg-[#e8e5d9] p-4 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#151612]">
                  Why time horizon matters
                </p>
                <p className="text-sm text-[#151612]">
                  When money is not tied to a near-term bill, investors use
                  equity funds to participate in business growth—while accepting
                  that prices fluctuate and recovery is never guaranteed.
                </p>
              </div>
            )}

            <ul className="space-y-2 text-sm text-[#414139]">
              <li className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#151612]" />
                <span>
                  Participates in the growth of businesses rather than earning
                  fixed low savings interest.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ArrowDownRight className="mt-0.5 h-4 w-4 shrink-0 text-[#793518]" />
                <span>
                  Before exploring any real fund, check its risk label, costs,
                  and redemption terms.
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
