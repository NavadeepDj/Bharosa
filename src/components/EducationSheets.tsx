import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { REPO_QUOTES } from '@/data/repo-quotes'
import { SAVINGS_COMPARISON } from '@/lib/bharosa-core'

interface HowFundsWorkDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function HowFundsWorkDialog({
  open,
  onOpenChange,
}: HowFundsWorkDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>How a mutual fund works</DialogTitle>
          <DialogDescription>
            General education only — no fund picks, return promises, or advice.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm leading-relaxed text-[#151612]">
          <p className="rounded-lg border border-[#c9c6ba] bg-[#e8e5d9] p-3.5 font-medium">
            “{REPO_QUOTES.howFundWorks}”
          </p>
          <div className="space-y-2">
            <h4 className="font-semibold text-[#151612]">
              Why would anyone consider a fund?
            </h4>
            <p className="text-[#54544b]">{REPO_QUOTES.whyConsiderFund}</p>
          </div>
          <Separator />
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#c9c6ba] p-3">
              <p className="font-semibold text-[#151612]">1. Risk label</p>
              <p className="mt-1 text-xs text-[#54544b]">
                Check the Riskometer before exploring any real scheme.
              </p>
            </div>
            <div className="rounded-lg border border-[#c9c6ba] p-3">
              <p className="font-semibold text-[#151612]">2. Costs</p>
              <p className="mt-1 text-xs text-[#54544b]">
                Check expense ratios and any exit loads in scheme documents.
              </p>
            </div>
            <div className="rounded-lg border border-[#c9c6ba] p-3">
              <p className="font-semibold text-[#151612]">3. Redemption terms</p>
              <p className="mt-1 text-xs text-[#54544b]">
                Selling units and receiving bank credit are separate steps with
                cutoffs and settlement timelines.
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface SavingsComparisonDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SavingsComparisonDialog({
  open,
  onOpenChange,
}: SavingsComparisonDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Fictional 30-day savings comparison</DialogTitle>
          <DialogDescription>
            Labelled separately from the two market endings. Not an FD quote.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm text-[#151612]">
          <div className="rounded-lg border border-[#c9c6ba] bg-[#e8e5d9] p-4">
            <p className="text-xs font-medium text-[#54544b]">
              Fictional simple-interest savings (3% p.a. for 30 days)
            </p>
            <p className="mt-1.5 font-mono text-sm text-[#151612] tabular-nums">
              {SAVINGS_COMPARISON.formula}
            </p>
            <div className="mt-3 flex items-baseline justify-between border-t border-[#c9c6ba] pt-3">
              <span className="text-[#54544b]">Day 30 fictional total</span>
              <span className="text-lg font-semibold tabular-nums">
                ₹{SAVINGS_COMPARISON.total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <p className="leading-relaxed text-[#54544b]">
            In a savings-style baseline, principal stays predictable for a
            known 30-day bill, earning ₹24.66 in this fictional example—whereas
            equity-oriented funds can participate in business growth over time
            but can also fall below your ₹10,000 bill on a fixed date.
          </p>
          <p className="rounded-lg border border-[#c9c6ba] bg-[#f1eee4] p-3 text-xs font-medium text-[#151612]">
            “{REPO_QUOTES.criticalPromise}”
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
