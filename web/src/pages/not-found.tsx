import { Link } from 'react-router'
import notFoundImage from '../assets/404.svg'
import { CenteredCard } from '../components/centered-card.tsx'

export function NotFound() {
  return (
    <CenteredCard
      image={<img src={notFoundImage} alt="404" className="h-18 lg:h-auto" />}
      title="Link não encontrado"
    >
      <p>
        O link que você está tentando acessar não existe, foi removido ou é uma URL inválida.
        Saiba mais em <Link to="/">brev.ly</Link>.
      </p>
    </CenteredCard>
  )
}
