import { useState } from 'react'
import {
  ArrowUpRight,
  TrendingDown,
  Clock3,
  Sprout,
  Layers,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from './ui/dialog'
import { Button } from './ui/button'

export const questions = [
  {
    icon: TrendingDown,
    title: 'What if the value falls?',
    heading: 'Two days, two possibilities',
    fact: 'A fund can lose value even while you still own the units.',
  },
  {
    icon: Clock3,
    title: 'Can I get it in time?',
    heading: 'When can I use the cash?',
    fact: 'A request to sell and a credit to your bank are separate steps. Check the scheme’s payout terms.',
  },
  {
    icon: Sprout,
    title: 'How could it grow?',
    heading: 'What changes the value?',
    fact: 'An equity fund owns company shares. If those shares rise or fall in value, the units you own can change in value too.',
  },
  {
    icon: Layers,
    title: 'Where does it go?',
    heading: 'Your share of the pool',
    fact: 'A fund pools money from many people. Your units represent your share of that pool. An equity fund uses the pool to buy shares in companies.',
  },
]
function Example({ index }: { index: number }) {
  const [later, setLater] = useState(false)
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(false)
  const access = index === 1
  const item = questions[index]
  return (
    <DialogContent className="lesson">
      <p className="eyebrow">Self-guided · Fictional money</p>
      <DialogTitle>{item.heading}</DialogTitle>
      <DialogDescription>{item.fact}</DialogDescription>
      {access ? (
        <>
          <div className="payout">
            <span>
              Units worth <b>₹400</b>
            </span>
            <span>Request to sell</span>
            <span>
              Bank credit <b>When?</b>
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {['Tomorrow', 'In 3 months'].map((date, i) => (
              <Button
                key={date}
                aria-pressed={later === !!i}
                variant={later === !!i ? 'default' : 'outline'}
                onClick={() => setLater(!!i)}
              >
                {date}
              </Button>
            ))}
          </div>
          <p aria-live="polite">
            For a ₹500 bill{' '}
            {later
              ? 'in three months, you have more time, but recovery is uncertain.'
              : 'tomorrow, you need to check the bank credit date.'}{' '}
            At today’s fictional value you’re ₹100 short.
          </p>
        </>
      ) : index === 3 ? (
        <p className="units">
          ₹500 at ₹10 per unit buys <strong>50 units</strong> in this fictional
          fund. If each unit falls to ₹8, those same units are worth ₹400.
        </p>
      ) : (
        <>
          <p>Start with ₹500. After two days you might have</p>
          <div className="possibilities">
            <span>
              <b>₹400</b> ₹100 less
            </span>
            <span>
              <b>₹550</b> ₹50 more
            </span>
          </div>
          <p>These made-up endings tell us nothing about the odds.</p>
          {index === 0 && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setChecked(true)
              }}
            >
              <label htmlFor="drop">
                If ₹400 falls again to ₹350, how much is missing from the
                original ₹500?
              </label>
              <div className="flex gap-2 mt-2">
                <input
                  id="drop"
                  required
                  pattern="[0-9]+"
                  inputMode="numeric"
                  placeholder="Rupees"
                  value={answer}
                  onChange={(e) => {
                    setAnswer(e.target.value)
                    setChecked(false)
                  }}
                />
                <Button>Check</Button>
              </div>
              <p role="status">
                {checked &&
                  (Number(answer) === 150
                    ? 'Yes. The two drops add up to ₹150.'
                    : Number(answer) === 50
                      ? 'That’s the second drop. Add the first ₹100 loss.'
                      : 'Try subtracting ₹350 from the starting ₹500.')}
              </p>
            </form>
          )}
        </>
      )}
      <a
        className="source"
        target="_blank"
        rel="noreferrer"
        href={
          'https://investor.sebi.gov.in/' +
          (access ? 'open_ended_fund' : 'understanding_mf') +
          '.html'
        }
      >
        SEBI Investor · {access ? 'Open-ended funds' : 'Mutual fund basics'} ↗
      </a>
      <div className="flex flex-wrap gap-2">
        <DialogClose asChild>
          <Button variant="outline">Back to questions</Button>
        </DialogClose>
        <DialogClose asChild>
          <Button asChild>
            <a href="#rehearsal">Try Meera’s story</a>
          </Button>
        </DialogClose>
      </div>
    </DialogContent>
  )
}
export function Questions() {
  return (
    <section id="questions">
      <h2 className="eyebrow">Start with a question</h2>
      <div>
        {questions.map(({ title, icon: Icon }, index) => (
          <Dialog key={title}>
            <DialogTrigger className="topic">
              <Icon size={22} />
              {title}
              <ArrowUpRight size={18} />
            </DialogTrigger>
            <Example index={index} />
          </Dialog>
        ))}
      </div>
    </section>
  )
}
