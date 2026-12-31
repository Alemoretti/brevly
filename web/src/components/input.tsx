import { WarningIcon } from '@phosphor-icons/react'
import { type ComponentProps, useId } from 'react'

type InputProps = Omit<ComponentProps<'input'>, 'className' | 'id'> & {
  label: string
  error?: string
}

export function Input({ label, error, ...props }: InputProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="group flex flex-col gap-2" data-error={error ? true : undefined}>
      <label
        htmlFor={id}
        className="text-xs text-gray-500 uppercase group-focus-within:font-bold group-focus-within:text-blue-base group-data-error:font-bold group-data-error:text-danger"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className="h-12 w-full rounded-lg border border-gray-300 px-3.75 text-md text-gray-600 caret-blue-base outline-none placeholder:text-gray-400 focus:ring-[0.5px] not-aria-invalid:focus:border-blue-base not-aria-invalid:focus:ring-blue-base aria-invalid:border-danger aria-invalid:ring-[0.5px] aria-invalid:ring-danger"
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-2 text-sm text-gray-500">
          <WarningIcon className="size-4 shrink-0 text-danger" />
          {error}
        </p>
      )}
    </div>
  )
}
