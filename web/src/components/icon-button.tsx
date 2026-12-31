import type { ComponentProps } from 'react'

type IconButtonProps = Omit<ComponentProps<'button'>, 'className' | 'aria-label'> & {
  label: string
}

export function IconButton({ label, ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="flex size-8 shrink-0 items-center justify-center rounded-sm border border-transparent bg-gray-200 text-gray-600 transition-colors enabled:hover:border-blue-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-base disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-4"
      {...props}
    />
  )
}
