import type { ComponentProps } from 'react'

const variants = {
  primary:
    'h-12 w-full rounded-lg bg-blue-base px-5 text-md text-white enabled:hover:bg-blue-dark',
  secondary:
    'h-8 rounded-sm border border-transparent bg-gray-200 px-1.75 text-sm text-gray-500 enabled:hover:border-blue-base',
}

type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & {
  variant?: keyof typeof variants
}

export function Button({ variant = 'primary', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`flex shrink-0 items-center justify-center gap-1.5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-base disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4 [&_svg]:text-gray-600 ${variants[variant]}`}
      {...props}
    />
  )
}
