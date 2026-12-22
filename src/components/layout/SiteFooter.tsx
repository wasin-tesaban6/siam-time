import type { HistoricalLocation } from "@/data";
import { getMessages, localize } from "@/i18n";
import { PhotoCredit } from "@/components/ui/PhotoCredit";
import { Logo } from "./Logo";

export function SiteFooter({ locations }: { locations: HistoricalLocation[] }) {
  const t = getMessages();
  return (
    <footer className="bg-charcoal py-14 text-cream">
      <div className="shell grid gap-10 md:grid-cols-[1fr_2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-stone">{t.footer.yearNote}</p>
        </div>
        <div className="text-sm text-stone">
          <p className="text-cream">
            {t.footer.credits} {t.footer.creditsNote}
          </p>
          <ul className="mt-2 space-y-1">
            {locations.map((l) => (
              <li key={l.id}>
                {localize(l.name)}: <PhotoCredit photo={l.photo} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
