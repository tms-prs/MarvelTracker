import type { Metadata } from "next";
import { MyList } from "@/components/my-list";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Ma liste",
  description:
    "Votre progression dans l'univers Marvel : ce que vous avez vu, ce qu'il reste, et la prochaine œuvre à regarder.",
};

export default function MyListPage() {
  return (
    <>
      <PageHeader
        overline="Suivi personnel"
        title="Ma liste"
        lead="Votre progression est rattachée à votre compte et ne vous quitte pas : vous la retrouvez sur n'importe quel appareil, et personne d'autre n'y a accès."
      />
      <MyList />
    </>
  );
}
