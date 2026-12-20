import * as React from 'react'
import { cn } from '@/lib/utils'

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex min-h-[48px] w-full rounded-lg border border-[#c9c6ba] bg-[#faf8f0] px-3.5 py-2.5 text-base text-[#151612] placeholder:text-[#54544b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151612] disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        ref={ref}
        {...props}
      />
    )
  },
)
Input.displayName = 'Input'

export { Input }
