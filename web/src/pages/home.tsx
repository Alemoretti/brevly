import logo from '../assets/logo.svg'
import { LinkForm } from '../components/link-form.tsx'
import { LinkList } from '../components/link-list.tsx'

export function Home() {
  return (
    <main className="mx-auto flex max-w-[1004px] flex-col gap-6 px-3 py-8 lg:gap-8 lg:py-22">
      <h1 className="self-center lg:self-start">
        <img src={logo} alt="brev.ly" />
      </h1>
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-5">
        <LinkForm />
        <LinkList />
      </div>
    </main>
  )
}
