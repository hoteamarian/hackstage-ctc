import Link from "next/link";
import { PageTitle } from "@/components/page-title";

/** Any address that leads nowhere. */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-[560px] flex-col items-center justify-center px-4 py-16 text-center">
      <PageTitle title="Pagina nu a fost găsită" className="justify-center" />
      <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground ui-hover:bg-primary/85 ui-focus:ring-2 ui-focus:ring-ring">
        Înapoi acasă
      </Link>
    </main>
  );
}
