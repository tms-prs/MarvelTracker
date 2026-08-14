import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { AuthDialog } from "@/components/auth-dialog";
import { AuthProvider } from "@/components/auth-provider";
import { FooterNav } from "@/components/footer-nav";
import { SiteHeader } from "@/components/site-header";
import { WorkDialogProvider } from "@/components/work-dialog";
import "./globals.css";

/** Police unique du système : Archivo, titres en 800, texte en 400. */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Marvel Tracker — l'ordre des films et séries Marvel",
    template: "%s — Marvel Tracker",
  },
  description:
    "Le guide de visionnage du Marvel Cinematic Universe : ordre de sortie, ordre chronologique, parcours essentiel, fiches héros et suivi de ce que vous avez déjà vu.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className={`${archivo.variable} flex min-h-screen flex-col antialiased`}>
        {/* Session et fenêtre de connexion, disponibles dans tout l'arbre.
            La fenêtre est montée ici, à côté du provider et non dedans, pour
            éviter un cycle d'import entre les deux modules. */}
        <AuthProvider>
          <SiteHeader />
          {/* La fiche d'une œuvre s'ouvre depuis n'importe quelle affiche ou
              n'importe quel titre : son provider enveloppe donc tout le corps. */}
          <WorkDialogProvider>
            {/* Pleine largeur : les sections gèrent leur propre confinement. */}
            <main className="flex-1">{children}</main>
          </WorkDialogProvider>
          <footer className="mt-auto border-t-2 border-divider">
            <div className="flex flex-col gap-3 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-10">
              <p className="kicker text-neutral-700">Marvel Tracker</p>
              <p className="max-w-[70ch] text-xs leading-relaxed text-neutral-700">
                Projet personnel, sans affiliation avec Marvel Studios ou The Walt Disney Company.
                Affiches et synopsis fournis par TMDB.
              </p>
              <FooterNav />
            </div>
          </footer>
          <AuthDialog />
        </AuthProvider>
      </body>
    </html>
  );
}
