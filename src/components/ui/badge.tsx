import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex min-w-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[#151612] text-[#f1eee4]',
        secondary: 'border-[#c9c6ba] bg-[#e8e5d9] text-[#151612]',
        teal: 'border-[#c9c6ba] bg-[#e8e5d9] text-[#151612]',
        warm: 'border-[#e9ad91] bg-[#ffe2cd] text-[#793518]',
        outline: 'border-[#c9c6ba] text-[#151612]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
