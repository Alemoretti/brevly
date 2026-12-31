import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useParams } from 'react-router'
import { ApiError, visitLink } from '../api.ts'
import logoIcon from '../assets/logo-icon.svg'
import { Button } from '../components/button.tsx'
import { CenteredCard } from '../components/centered-card.tsx'
import { NotFound } from './not-found.tsx'

const isNotFound = (error: Error | null) => error instanceof ApiError && error.status === 404

export function Redirect() {
  const { shortUrl = '' } = useParams()

  // A query runs once even when effects run twice, so each visit counts one access.
  const { data, error, refetch } = useQuery({
    queryKey: ['visit', shortUrl],
    queryFn: () => visitLink(shortUrl),
    staleTime: Infinity,
    retry: (failureCount, error) => failureCount < 1 && !isNotFound(error),
  })

  useEffect(() => {
    // Replaces the history entry so the back button does not redirect again.
    if (data) window.location.replace(data.originalUrl)
  }, [data])

  if (isNotFound(error)) return <NotFound />

  const image = <img src={logoIcon} alt="brev.ly" />

  if (error) {
    return (
      <CenteredCard image={image} title="Não foi possível abrir o link">
        <p className="mb-3">Verifique sua conexão e tente novamente.</p>
        <Button variant="secondary" onClick={() => refetch()}>
          Tentar novamente
        </Button>
      </CenteredCard>
    )
  }

  return (
    <CenteredCard image={image} title="Redirecionando...">
      <p>O link será aberto automaticamente em alguns instantes.</p>
      <p>
        Não foi redirecionado? <a href={data?.originalUrl}>Acesse aqui</a>
      </p>
    </CenteredCard>
  )
}
