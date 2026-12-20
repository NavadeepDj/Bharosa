import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { REPO_QUOTES } from '@/data/repo-quotes'
import {
  interpret,
  parseRupeeInput,
  REASON_META,
  replay,
  type Choice,
  type ConfirmedReason,
  type InterpretLabel,
} from '@/lib/bharosa-core'

type FlowStep =
  | 'invite'
  | 'dismissed'
  | 'scenario'
  | 'reason'
  | 'confirm'
  | 'outcomes'
  | 'check'
  | 'transfer'
  | 'reflect'
  | 'finish'

const SAMPLE_THOUGHTS = [
  'It always comes back.',
  'I know it could fall further.',
  'Will the bank credit my money tonight?',
  'Which mutual fund should I buy?',
]

interface BharosaRehearsalProps {
  onOpenHowFundsWork: () => void
  onOpenSavingsSheet: () => void
}

export function BharosaRehearsal({
  onOpenHowFundsWork,
  onOpenSavingsSheet,
}: BharosaRehearsalProps) {
  const [step, setStep] = useState<FlowStep>('invite')
  const [choice, setChoice] = useState<Choice | null>(null)
  const [rawThought, setRawThought] = useState('')
  const [interpreted, setInterpreted] = useState<InterpretLabel | null>(null)
  const [confirmedReason, setConfirmedReason] =
    useState<ConfirmedReason | null>(null)
  const [showManualChoices, setShowManualChoices] = useState(false)

  const [checkYesNo, setCheckYesNo] = useState<'yes' | 'no' | null>(null)
  const [checkNumber, setCheckNumber] = useState('')
  const [checkStatus, setCheckStatus] = useState<'idle' | 'correct' | 'wrong'>(
    'idle',
  )

  const [transferGapInput, setTransferGapInput] = useState('')
  const [transferGuarantee, setTransferGuarantee] = useState<
    'yes' | 'no' | null
  >(null)
  const [transferStatus, setTransferStatus] = useState<
    'idle' | 'correct' | 'wrong'
  >('idle')

  const panel = useRef<HTMLDivElement>(null)
  const previousStep = useRef(step)
  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    panel.current?.focus({ preventScroll: true })
    panel.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, [step])

  const resetAll = (targetStep: FlowStep = 'invite') => {
    setStep(targetStep)
    setChoice(null)
    setRawThought('')
    setInterpreted(null)
    setConfirmedReason(null)
    setShowManualChoices(false)
    setCheckYesNo(null)
    setCheckNumber('')
    setCheckStatus('idle')
    setTransferGapInput('')
    setTransferGuarantee(null)
    setTransferStatus('idle')
  }

  const handleSelectChoice = (nextChoice: Choice) => {
    setChoice(nextChoice)
    setRawThought('')
    setInterpreted(null)
    setConfirmedReason(null)
    setShowManualChoices(false)
    setCheckYesNo(null)
    setCheckNumber('')
    setCheckStatus('idle')
    setStep('reason')
  }

  const handleInterpretSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const label = interpret(rawThought)
    setInterpreted(label)
    if (label === 'clarify') {
      setShowManualChoices(true)
      setStep('confirm')
    } else if (label === 'education') {
      setShowManualChoices(false)
      setStep('confirm')
    } else {
      setShowManualChoices(false)
      setStep('confirm')
    }
  }

  const handleConfirmReason = (reason: ConfirmedReason) => {
    setTransferStatus('idle')
    setTransferGapInput('')
    setTransferGuarantee(null)
    setConfirmedReason(reason)
    setRawThought('')
    setCheckYesNo(null)
    setCheckNumber('')
    setCheckStatus('idle')
    setStep('outcomes')
  }

  const handleBack = () => {
    if (step === 'scenario') setStep('invite')
    else if (step === 'reason') setStep('scenario')
    else if (step === 'confirm') setStep('reason')
    else if (step === 'outcomes') setStep('reason')
    else if (step === 'check') setStep('outcomes')
    else if (step === 'transfer') setStep('check')
    else if (step === 'reflect') setStep('transfer')
    else if (step === 'finish') setStep('reflect')
  }

  const currentReplay =
    choice && confirmedReason ? replay(choice, confirmedReason) : null
  const reasonMeta = confirmedReason ? REASON_META[confirmedReason] : null

  const handleVerifyCheck = () => {
    if (!reasonMeta) return
    if (reasonMeta.expectedAnswerType === 'yesno') {
      if (!checkYesNo) return
      setCheckStatus(
        checkYesNo === reasonMeta.expectedYesNo ? 'correct' : 'wrong',
      )
    } else {
      const parsed = parseRupeeInput(checkNumber)
      if (parsed === null) {
        setCheckStatus('wrong')
        return
      }
      setCheckStatus(parsed === reasonMeta.expectedNumber ? 'correct' : 'wrong')
    }
  }

  const handleVerifyTransfer = () => {
    const parsedGap = parseRupeeInput(transferGapInput)
    if (parsedGap === 300 && transferGuarantee === 'no') {
      setTransferStatus('correct')
    } else {
      setTransferStatus('wrong')
    }
  }

  const stepIndexMap: Record<FlowStep, number> = {
    invite: 1,
    dismissed: 0,
    scenario: 2,
    reason: 3,
    confirm: 3,
    outcomes: 4,
    check: 5,
    transfer: 5,
    reflect: 5,
    finish: 6,
  }
  const activeStepNumber = stepIndexMap[step]

  return (
    <Card
      data-step={activeStepNumber}
      ref={panel}
      tabIndex={-1}
      aria-label={
        activeStepNumber
          ? `Story step ${activeStepNumber} of 6`
          : 'Practice closed'
      }
      className="storyPanel mx-auto w-full max-w-[510px] border-[#c9c6ba] bg-[#faf8f0] shadow-sm"
    >
      {/* Persistent Practice + Exit Header */}
      <div className="border-b border-[#c9c6ba] bg-[#f1eee4]">
        <div className="flex items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2">
            {step !== 'invite' && step !== 'dismissed' && (
              <button
                type="button"
                onClick={handleBack}
                aria-label="Go back one step"
                className="inline-flex h-12 w-12 items-center justify-center rounded-lg text-[#151612] hover:bg-[#e8e5d9] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <Badge variant="secondary" className="font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" />
              Practice • fictional money
            </Badge>
          </div>
          {step !== 'dismissed' && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => resetAll('dismissed')}
              className="px-3 text-xs text-[#54544b] hover:text-[#151612]"
            >
              <X className="h-4 w-4" />
              Exit
            </Button>
          )}
        </div>
        {activeStepNumber > 0 && (
          <div
            className="h-1 w-full bg-[#e8e5d9]"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={6}
            aria-valuenow={activeStepNumber}
            aria-label={`Step ${activeStepNumber} of 6`}
          >
            <div
              className="bharosa-meter-fill h-full w-full bg-[#151612]"
              style={{ transform: `scaleX(${activeStepNumber / 6})` }}
            />
          </div>
        )}
      </div>

      <div key={step} className="bharosa-step-enter">
        {/* Screen 0: Dismissed */}
        {step === 'dismissed' && (
          <CardContent className="space-y-4 p-6 text-left">
            <p className="text-base font-medium text-[#151612]">
              Practice closed. No personal data or choices were saved.
            </p>
            <p className="text-sm text-[#54544b]">
              You can reopen Meera’s fictional story whenever you want to try a
              decision.
            </p>
            <Button
              type="button"
              className="w-full"
              onClick={() => resetAll('invite')}
            >
              Reopen story card
            </Button>
          </CardContent>
        )}

        {/* Screen 1: Invitation */}
        {step === 'invite' && (
          <>
            <CardHeader className="space-y-3 pb-4">
              <div className="rounded-lg border border-[#c9c6ba] bg-[#f1eee4] px-3.5 py-2.5 text-xs text-[#54544b]">
                <CheckCircle2 size={18} className="inline mr-2" />
                Sample payment · ₹480 electricity bill paid
              </div>
              <CardTitle className="font-serif text-2xl leading-snug text-[#151612]">
                {REPO_QUOTES.inviteHeadline}
              </CardTitle>
              <CardDescription className="text-base text-[#54544b]">
                {REPO_QUOTES.inviteSubcopy}
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex flex-col gap-2.5 sm:flex-row">
              <Button
                type="button"
                className="w-full sm:flex-1"
                onClick={() => setStep('scenario')}
              >
                Try the story
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:flex-1"
                onClick={() => resetAll('dismissed')}
              >
                No thanks
              </Button>
            </CardFooter>
          </>
        )}

        {/* Screen 2: The Decision */}
        {step === 'scenario' && (
          <>
            <CardHeader className="space-y-3 pb-3">
              <CardTitle className="text-xl text-[#151612]">
                Meera’s course fee
              </CardTitle>
              <p className="text-sm leading-relaxed text-[#54544b]">
                Meera needs{' '}
                <span className="font-semibold text-[#151612] tabular-nums">
                  ₹10,000
                </span>{' '}
                for a course on day 30. She put it into a fictional equity fund,
                which pools money to buy company shares.
              </p>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-xl border border-[#c9c6ba] bg-[#f1eee4] p-4">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="text-xs text-[#54544b]">Day 0 (100 units)</p>
                    <p className="text-lg font-bold text-[#151612] tabular-nums">
                      ₹10,000
                    </p>
                  </div>
                  <span className="text-[#54544b]" aria-hidden="true">
                    →
                  </span>
                  <div className="text-right">
                    <p className="text-xs text-[#54544b]">
                      Day 15 (₹82 / unit)
                    </p>
                    <p className="text-lg font-bold text-[#a03517] tabular-nums">
                      ₹8,200 <small className="block">down 18%</small>
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[#c9c6ba] pt-2.5 text-xs text-[#54544b]">
                  <span>Day 30 goal: ₹10,000</span>
                  <button
                    type="button"
                    onClick={onOpenSavingsSheet}
                    className="font-semibold text-[#151612] underline underline-offset-4 hover:text-[#414139] cursor-pointer"
                  >
                    Compare ₹24.66 savings
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-sm font-semibold text-[#151612]">
                  What would you like to try?
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => handleSelectChoice('hold')}
                  >
                    Hold the units
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => handleSelectChoice('sell')}
                  >
                    Sell all units
                  </Button>
                </div>
              </div>
            </CardContent>
          </>
        )}

        {/* Screen 3: Why? */}
        {step === 'reason' && (
          <>
            <CardHeader className="space-y-2 pb-3">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">
                  Selected:{' '}
                  {choice === 'hold' ? 'Hold the units' : 'Sell all units'}
                </Badge>
              </div>
              <CardTitle className="text-xl">
                What went through your mind?
              </CardTitle>
              <CardDescription>
                Use fictional details. You can correct the suggested meaning.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleInterpretSubmit} className="space-y-3">
                <Input
                  value={rawThought}
                  onChange={(e) => setRawThought(e.target.value.slice(0, 160))}
                  placeholder="Type your reason here"
                  maxLength={160}
                  aria-label="Your reason for this choice"
                />
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_THOUGHTS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setRawThought(sample)}
                      className="min-h-[48px] rounded-lg border border-[#c9c6ba] bg-[#f1eee4] px-3 py-2 text-left text-xs text-[#414139] hover:border-[#151612] hover:text-[#151612] cursor-pointer"
                    >
                      “{sample}”
                    </button>
                  ))}
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={!rawThought.trim()}
                >
                  Continue with this reason
                </Button>
              </form>

              <Separator />

              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setInterpreted('clarify')
                    setShowManualChoices(true)
                    setStep('confirm')
                  }}
                >
                  Choose a reason
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => handleConfirmReason('skip')}
                >
                  Skip
                </Button>
              </div>
            </CardContent>
          </>
        )}

        {/* Screen 3b: Confirm / Clarify / Education */}
        {step === 'confirm' && (
          <>
            <CardHeader className="space-y-2 pb-3">
              <CardTitle className="text-xl">
                {interpreted === 'education'
                  ? 'We can explain how funds work'
                  : showManualChoices
                    ? 'Which comes closest?'
                    : 'Did I understand you?'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {interpreted === 'education' && (
                <div className="space-y-3 rounded-xl border border-[#c9c6ba] bg-[#f1eee4] p-4">
                  <p className="text-sm font-semibold text-[#151612]">
                    “{REPO_QUOTES.educationRefusal}”
                  </p>
                  <p className="text-xs text-[#54544b]">
                    This practice story never recommends real funds or personal
                    trades. You can read how funds work, pick a story reason, or
                    skip.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onOpenHowFundsWork}
                  >
                    <BookOpen className="h-4 w-4" />
                    How a fund works
                  </Button>
                </div>
              )}

              {!showManualChoices &&
                (interpreted === 'certain' ||
                  interpreted === 'uncertain' ||
                  interpreted === 'deadline') && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-[#c9c6ba] bg-[#f1eee4] p-4">
                      <p className="text-xs font-medium text-[#54544b]">
                        You can change this
                      </p>
                      <p className="mt-1 text-base font-semibold text-[#151612]">
                        “{REASON_META[interpreted].confirmSentence}”
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <Button
                        type="button"
                        onClick={() => handleConfirmReason(interpreted)}
                      >
                        Yes
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowManualChoices(true)}
                      >
                        Change
                      </Button>
                    </div>
                  </div>
                )}

              {(showManualChoices || interpreted === 'education') && (
                <div className="space-y-2.5">
                  {(['certain', 'uncertain', 'deadline'] as const).map((id) => (
                    <Button
                      key={id}
                      type="button"
                      variant="outline"
                      className="h-auto w-full justify-start py-3 text-left font-medium whitespace-normal"
                      onClick={() => handleConfirmReason(id)}
                    >
                      {REASON_META[id].confirmSentence}
                    </Button>
                  ))}
                  <Button
                    type="button"
                    variant="ghost"
                    className="w-full"
                    onClick={() => handleConfirmReason('skip')}
                  >
                    Skip the reason
                  </Button>
                </div>
              )}
            </CardContent>
          </>
        )}

        {/* Screen 4: Replay */}
        {step === 'outcomes' && currentReplay && (
          <>
            <CardHeader className="space-y-1.5 pb-3">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">
                  {currentReplay.choice === 'hold'
                    ? 'Choice: Hold the units'
                    : 'Choice: Sell all units'}
                </Badge>
                <span className="text-xs font-medium text-[#54544b] tabular-nums">
                  Day 30 fee · ₹10,000
                </span>
              </div>
              <CardTitle className="text-xl">
                One choice, two possible endings
              </CardTitle>
              <CardDescription>
                {REASON_META[currentReplay.reason].confirmSentence}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {currentReplay.endings.map((ending) => (
                  <div
                    key={ending.path}
                    className="rounded-xl border border-[#c9c6ba] bg-[#f1eee4] p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#54544b]">
                      {ending.path === 'rebound'
                        ? 'Partial rebound'
                        : 'Further fall'}
                    </p>
                    <p className="mt-1.5 text-2xl font-bold text-[#151612] tabular-nums">
                      ₹{ending.value.toLocaleString('en-IN')}
                    </p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#c9c6ba]">
                      <div
                        className="bharosa-meter-fill h-full w-full rounded-full bg-[#151612]"
                        style={{ transform: `scaleX(${ending.value / 10000})` }}
                      />
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-[#793518] tabular-nums">
                      ₹{ending.gap.toLocaleString('en-IN')} short of ₹10,000
                    </p>
                    {currentReplay.choice === 'sell' && (
                      <p className="mt-2 border-t border-[#c9c6ba] pt-2 text-xs text-[#54544b] tabular-nums">
                        If held instead: ₹
                        {ending.ifHeld.toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <p className="text-sm">
                Both examples leave a gap. Other outcomes are possible.
              </p>
              <p className="timing">
                <b>When can Meera use the money?</b>{' '}
                {currentReplay.choice === 'sell'
                  ? 'The ₹8,200 is fictional sale proceeds. '
                  : ''}
                Selling and receiving cash are separate steps. Check the
                scheme’s payout terms.
              </p>

              <div className="flex flex-col gap-2.5">
                <Button
                  type="button"
                  className="w-full"
                  onClick={() => setStep('check')}
                >
                  Check my understanding
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() =>
                    handleSelectChoice(
                      currentReplay.choice === 'hold' ? 'sell' : 'hold',
                    )
                  }
                >
                  Try the other choice (
                  {currentReplay.choice === 'hold' ? 'Sell' : 'Hold'})
                </Button>
              </div>
            </CardContent>
          </>
        )}

        {/* Screen 5a: Explain it back */}
        {step === 'check' && reasonMeta && (
          <>
            <CardHeader className="space-y-1.5 pb-3">
              <Badge variant="secondary" className="w-fit">
                Explain it back
              </Badge>
              <CardTitle className="text-xl">{reasonMeta.prompt}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {reasonMeta.expectedAnswerType === 'yesno' ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant={checkYesNo === 'yes' ? 'default' : 'outline'}
                    onClick={() => {
                      setCheckYesNo('yes')
                      setCheckStatus('idle')
                    }}
                  >
                    Yes
                  </Button>
                  <Button
                    type="button"
                    variant={checkYesNo === 'no' ? 'default' : 'outline'}
                    onClick={() => {
                      setCheckYesNo('no')
                      setCheckStatus('idle')
                    }}
                  >
                    No
                  </Button>
                </div>
              ) : (
                <Input
                  value={checkNumber}
                  onChange={(e) => {
                    setCheckNumber(e.target.value)
                    setCheckStatus('idle')
                  }}
                  placeholder="Enter amount in ₹"
                  inputMode="numeric"
                  aria-label="Missing amount in rupees"
                />
              )}

              {checkStatus === 'wrong' && (
                <div
                  role="status"
                  className="rounded-xl border border-[#e9ad91] bg-[#ffe2cd]/60 p-3.5 text-sm text-[#793518]"
                >
                  <p className="font-semibold">Not quite — try again.</p>
                  <p className="mt-1">{reasonMeta.wrongHint}</p>
                </div>
              )}

              {checkStatus === 'correct' && (
                <div
                  role="status"
                  className="rounded-xl border border-[#c9c6ba] bg-[#e8e5d9] p-3.5 text-sm text-[#151612]"
                >
                  <p className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="h-4 w-4" />
                    {reasonMeta.feedback}
                  </p>
                </div>
              )}

              {checkStatus !== 'correct' ? (
                <Button
                  type="button"
                  className="w-full"
                  onClick={handleVerifyCheck}
                  disabled={
                    reasonMeta.expectedAnswerType === 'yesno'
                      ? !checkYesNo
                      : !checkNumber.trim()
                  }
                >
                  Check answer
                </Button>
              ) : (
                <Button
                  type="button"
                  className="w-full"
                  onClick={() => setStep('transfer')}
                >
                  Try a new amount
                </Button>
              )}
            </CardContent>
          </>
        )}

        {/* Screen 5b: Transfer check on unseen ₹5,000 bill */}
        {step === 'transfer' && (
          <>
            <CardHeader className="space-y-1.5 pb-3">
              <Badge variant="warm" className="w-fit">
                New amount check
              </Badge>
              <CardTitle className="text-xl">
                A different ₹5,000 bill is due today
              </CardTitle>
              <CardDescription className="text-sm text-[#54544b]">
                The units are worth ₹4,700. Answer both before continuing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="transfer-gap"
                  className="block text-sm font-semibold text-[#151612]"
                >
                  1. How much is missing?
                </label>
                <Input
                  id="transfer-gap"
                  value={transferGapInput}
                  onChange={(e) => {
                    setTransferGapInput(e.target.value)
                    setTransferStatus('idle')
                  }}
                  placeholder="Enter amount in ₹"
                  inputMode="numeric"
                />
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-[#151612]">
                  2. Would waiting guarantee full recovery?
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant={
                      transferGuarantee === 'yes' ? 'default' : 'outline'
                    }
                    onClick={() => {
                      setTransferGuarantee('yes')
                      setTransferStatus('idle')
                    }}
                  >
                    Yes
                  </Button>
                  <Button
                    type="button"
                    variant={transferGuarantee === 'no' ? 'default' : 'outline'}
                    onClick={() => {
                      setTransferGuarantee('no')
                      setTransferStatus('idle')
                    }}
                  >
                    No
                  </Button>
                </div>
              </div>

              {transferStatus === 'wrong' && (
                <div
                  role="status"
                  className="rounded-xl border border-[#e9ad91] bg-[#ffe2cd]/60 p-3.5 text-sm text-[#793518]"
                >
                  <p className="font-semibold">
                    Check both answers and try again.
                  </p>
                  <p className="mt-1">
                    Subtract ₹4,700 from ₹5,000 for the missing amount, and
                    recall whether waiting guarantees recovery.
                  </p>
                </div>
              )}

              {transferStatus === 'correct' && (
                <div
                  role="status"
                  className="rounded-xl border border-[#c9c6ba] bg-[#e8e5d9] p-3.5 text-sm text-[#151612]"
                >
                  <p className="flex items-center gap-1.5 font-semibold">
                    <CheckCircle2 className="h-4 w-4" />
                    ₹300 is missing, and waiting does not guarantee full
                    recovery.
                  </p>
                </div>
              )}

              {transferStatus !== 'correct' ? (
                <Button
                  type="button"
                  className="w-full"
                  onClick={handleVerifyTransfer}
                  disabled={!transferGapInput.trim() || !transferGuarantee}
                >
                  Check answers
                </Button>
              ) : (
                <Button
                  type="button"
                  className="w-full"
                  onClick={() => setStep('reflect')}
                >
                  Continue
                </Button>
              )}
            </CardContent>
          </>
        )}

        {step === 'reflect' && (
          <>
            <CardHeader>
              <CardTitle>What would you tell a friend?</CardTitle>
              <CardDescription>
                “If I don’t sell, I haven’t lost anything.”
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <label htmlFor="reflection">
                What can happen to the value of the units?
              </label>
              <textarea
                id="reflection"
                rows={3}
                maxLength={160}
                placeholder="Optional · Only for you"
              />
              <p className="text-sm">
                Your note stays here and clears when you leave this step.
              </p>
              <Button className="w-full" onClick={() => setStep('finish')}>
                See the takeaway
              </Button>
            </CardContent>
          </>
        )}
        {step === 'finish' && (
          <>
            <CardHeader className="space-y-2 pb-3">
              <Badge variant="secondary" className="w-fit">
                <HelpCircle className="h-3.5 w-3.5" />
                What you can check next time
              </Badge>
              <CardTitle className="font-serif text-xl leading-snug text-[#151612]">
                Holding keeps the units. Their value can still fall.
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed text-[#54544b]">
                Compare the amount available with the bill due on that date.
                Then check when the bank would credit the proceeds. Keeping
                savings accessible is a valid choice.
              </p>
              <div className="flex flex-col gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={onOpenHowFundsWork}
                >
                  <BookOpen className="h-4 w-4" />
                  How a fund works
                </Button>
                <Button
                  type="button"
                  className="w-full"
                  onClick={() => resetAll('scenario')}
                >
                  <RotateCcw className="h-4 w-4" />
                  Practise again
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => resetAll('dismissed')}
                >
                  Finish
                </Button>
              </div>
            </CardContent>
          </>
        )}
      </div>
    </Card>
  )
}
