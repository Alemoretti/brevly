import { DownloadSimpleIcon, LinkIcon } from '@phosphor-icons/react'
import { useInfiniteQuery, useMutation } from '@tanstack/react-query'
import { type ReactNode, useEffect, useRef } from 'react'
import { exportLinks, listLinks } from '../api.ts'
import { Button } from './button.tsx'
import { LinkItem } from './link-item.tsx'
import { Spinner } from './spinner.tsx'

export function LinkList() {
  const listEndRef = useRef<HTMLDivElement>(null)
  const query = useInfiniteQuery({
    queryKey: ['links'],
    queryFn: ({ pageParam }) => listLinks(pageParam),
    initialPageParam: null as number | null,
    getNextPageParam: (page) => page.nextCursor,
  })
  const { fetchNextPage, hasNextPage, isFetching, isFetchNextPageError } = query
  const links = query.data?.pages.flatMap((page) => page.links) ?? []

  const csv = useMutation({
    mutationFn: exportLinks,
    onSuccess: ({ url }) => window.location.assign(url),
  })

  const canLoadMore = hasNextPage && !isFetching && !isFetchNextPageError

  useEffect(() => {
    if (!canLoadMore || !listEndRef.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) fetchNextPage()
    })
    observer.observe(listEndRef.current)
    return () => observer.disconnect()
  }, [canLoadMore, fetchNextPage])

  return (
    <section className="rounded-lg bg-gray-100 p-6 lg:p-8">
      <header className="mb-4 flex items-center justify-between lg:mb-5">
        <h2 className="text-lg font-bold">Meus links</h2>
        <Button
          variant="secondary"
          disabled={links.length === 0 || csv.isPending}
          onClick={() => csv.mutate()}
        >
          {csv.isPending ? <Spinner /> : <DownloadSimpleIcon />}
          Baixar CSV
        </Button>
      </header>

      {csv.isError && (
        <p role="alert" className="mb-4 text-sm text-danger">
          Não foi possível gerar o CSV. Tente novamente.
        </p>
      )}

      {query.isPending && (
        <Message icon={<Spinner />}>Carregando links...</Message>
      )}

      {query.isLoadingError && (
        <Message icon={<LinkIcon />}>
          Não foi possível carregar os links
          <Button variant="secondary" onClick={() => query.refetch()}>
            Tentar novamente
          </Button>
        </Message>
      )}

      {query.data && links.length === 0 && (
        <Message icon={<LinkIcon />}>Ainda não existem links cadastrados</Message>
      )}

      {links.length > 0 && (
        <div className="relative -mr-3 max-h-[60dvh] overflow-y-auto pr-3 [scrollbar-color:var(--color-gray-300)_transparent] [scrollbar-width:thin]">
          <ul>
            {links.map((link) => (
              <LinkItem key={link.id} link={link} />
            ))}
          </ul>
          <div ref={listEndRef} className="flex justify-center">
            {query.isFetchingNextPage && (
              <span role="status" aria-label="Carregando mais links" className="p-4">
                <Spinner />
              </span>
            )}
            {isFetchNextPageError && (
              <Button variant="secondary" onClick={() => fetchNextPage()}>
                Carregar mais links
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

function Message({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3.5 border-t border-gray-200 pt-8 pb-6.5 text-center text-xs text-gray-500 uppercase [&>svg]:size-8 [&>svg]:text-gray-400"
    >
      {icon}
      {children}
    </div>
  )
}
