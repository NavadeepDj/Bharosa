import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-normal rounded-lg text-sm font-semibold transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151612] disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-[#151612] text-[#f1eee4] hover:bg-[#393932] shadow-sm',
        destructive: 'bg-[#a03517] text-[#f1eee4] hover:bg-[#B91C1C]',
        outline:
          'border border-[#c9c6ba] bg-[#faf8f0] text-[#151612] hover:bg-[#e8e5d9]',
        secondary:
          'bg-[#e8e5d9] text-[#151612] hover:bg-[#c9c6ba]',
        ghost: 'text-[#151612] hover:bg-[#e8e5d9]',
        link: 'text-[#151612] underline-offset-4 hover:underline',
      },
      size: {
        default: 'min-h-[48px] px-5 py-2.5',
        sm: 'min-h-[48px] px-3.5 py-2 text-xs',
        lg: 'min-h-[52px] px-6 py-3 text-base',
        icon: 'h-12 w-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
