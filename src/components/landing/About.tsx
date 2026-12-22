import type { ConfidenceLevel } from "@/data";
import { getMessages } from "@/i18n";
import { ConfidenceMark } from "@/components/ui/Confidence";

const levels: ConfidenceLevel[] = ["VERIFIED", "RECONSTRUCTED", "INTERPRETATIVE"];

export function About() {
  const t = getMessages();
  return (
    <section id="about" className="py-20 md:py-28">
      <div className="shell grid gap-12 md:grid-cols-2 md:gap-20">
        <div>
          <h2 className="text-3xl md:text-4xl">{t.about.title}</h2>
          <p className="mt-5 max-w-prose">{t.about.body}</p>
        </div>
        <div>
          <h3 className="text-xl">{t.about.levelsTitle}</h3>
          <dl className="mt-4 border-b border-stone/50">
            {levels.map((level) => (
              <div key={level} className="grid grid-cols-[2.5rem_1fr] border-t border-stone/50 py-4">
                <ConfidenceMark level={level} className="mt-1.5 size-5 text-gold-deep" />
                <div>
                  <dt className="font-medium">{t.confidence[level].label}</dt>
                  <dd className="text-stone-deep">{t.confidence[level].description}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
