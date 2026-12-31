import { CheckIcon, CopyIcon, TrashIcon } from '@phosphor-icons/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { ApiError, deleteLink, type Link } from '../api.ts'
import { env } from '../env.ts'
import { IconButton } from './icon-button.tsx'
import { Spinner } from './spinner.tsx'

export function LinkItem({ link }: { link: Link }) {
  const queryClient = useQueryClient()
  const [isCopied, setIsCopied] = useState(false)
  const shortLink = new URL(link.shortUrl, env.VITE_FRONTEND_URL).href

  const { mutate, isPending, isError } = useMutation({
    mutationFn: async () => {
      try {
        await deleteLink(link.shortUrl)
      } catch (error) {
        // Already deleted elsewhere, so only the list needs an update.
        if (!(error instanceof ApiError && error.status === 404)) throw error
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['links'] }),
  })

  useEffect(() => {
    if (!isCopied) return
    const timeout = setTimeout(() => setIsCopied(false), 2000)
    return () => clearTimeout(timeout)
  }, [isCopied])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shortLink)
      setIsCopied(true)
    } catch {
      // Browsers block the clipboard outside HTTPS and localhost.
      window.prompt('Copie o link:', shortLink)
    }
  }

  function handleDelete() {
    if (window.confirm(`Deseja excluir o link brev.ly/${link.shortUrl}?`)) mutate()
  }

  return (
    <li className="border-t border-gray-200 py-[13.5px] last:pb-0 lg:py-[17.5px]">
      <div className="flex items-center gap-4 lg:gap-5">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <a
            href={shortLink}
            target="_blank"
            rel="noreferrer"
            title={shortLink}
            className="truncate text-md font-semibold text-blue-base hover:underline focus-visible:underline focus-visible:outline-none"
          >
            brev.ly/{link.shortUrl}
          </a>
          <p title={link.originalUrl} className="truncate text-sm text-gray-500">
            {link.originalUrl.replace(/^https?:\/\//i, '')}
          </p>
        </div>

        <p className="shrink-0 text-sm text-gray-500">
          {link.accessCount} {link.accessCount === 1 ? 'acesso' : 'acessos'}
        </p>

        <div className="flex gap-1">
          <IconButton label="Copiar link" onClick={handleCopy} disabled={isPending}>
            {isCopied ? <CheckIcon /> : <CopyIcon />}
          </IconButton>
          <IconButton label="Excluir link" onClick={handleDelete} disabled={isPending}>
            {isPending ? <Spinner /> : <TrashIcon />}
          </IconButton>
        </div>
      </div>

      <span role="status" className="sr-only">
        {isCopied && 'Link copiado'}
      </span>
      {isError && (
        <p role="alert" className="mt-2 text-sm text-danger">
          Não foi possível excluir o link. Tente novamente.
        </p>
      )}
    </li>
  )
}
