import type { ReactNode } from 'react'

type CenteredCardProps = {
  image: ReactNode
  title: string
  children: ReactNode
}

export function CenteredCard({ image, title, children }: CenteredCardProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center px-3 pb-20 lg:pb-9">
      <div className="flex w-full max-w-[580px] flex-col items-center gap-6 rounded-lg bg-gray-100 px-5 py-12 text-center lg:px-12 lg:py-16">
        {image}
        <h1 className="text-xl font-bold">{title}</h1>
        <div className="flex flex-col items-center gap-1 text-md font-semibold text-gray-500 [&_a]:text-blue-base [&_a]:underline">
          {children}
        </div>
      </div>
    </main>
  )
}
