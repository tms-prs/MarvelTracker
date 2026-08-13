import { BtnLink, Kicker } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col justify-center px-5 py-20 sm:px-10">
      <Kicker className="mb-5">Erreur 404</Kicker>
      <p className="masthead text-accent">404</p>
      <div className="mt-6 border-t-2 border-divider pt-6">
        <h1 className="display-2 max-w-[20ch] text-balance">Cette page a été désintégrée</h1>
        <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-neutral-700 text-pretty">
          Un claquement de doigts, et elle a disparu. Elle reviendra peut-être dans cinq ans — en
          attendant, revenez sur un terrain connu.
        </p>
        <BtnLink href="/" className="mt-8">
          Retour à l&apos;accueil
        </BtnLink>
      </div>
    </div>
  );
}
