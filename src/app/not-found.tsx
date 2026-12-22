import Link from "next/link";
import { getMessages } from "@/i18n";

export default function NotFound() {
  const t = getMessages().errors;
  return (
    <div className="shell flex min-h-[calc(100svh-4rem)] flex-col items-start justify-center py-20">
      <h1 className="text-4xl">{t.notFoundTitle}</h1>
      <p className="mt-3">{t.notFoundBody}</p>
      <Link href="/explore" className="mt-6 bg-navy px-6 py-3.5 text-cream hover:bg-gold-deep">
        {t.toExplore}
      </Link>
    </div>
  );
}
