import Link from "next/link";

/** Any address that leads nowhere. */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[560px] flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-h1">Pagina nu a fost găsită</h1>
      <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground ui-hover:bg-primary/85 ui-focus:ring-2 ui-focus:ring-ring">
        Înapoi acasă
      </Link>
    </div>
  );
}
