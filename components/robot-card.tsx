import Image from "next/image";
import Link from "next/link";
import type { Robot } from "@/lib/robots";
import { robotImages } from "@/lib/robot-images";
import { LogoMark } from "@/components/logo";
import { localePath, type Locale } from "@/lib/i18n/config";

/** Lineup card. Renders the product cut-out when photos exist, otherwise a
 *  quiet placeholder panel — honest until every model has photography. */
export function RobotCard({
  robot,
  locale,
  strings,
}: {
  robot: Robot;
  locale: Locale;
  strings: { view: string; photoPlaceholder: string };
}) {
  const product = robotImages[robot.slug]?.product;
  const lead = robot.heroStats[0];

  return (
    <Link
      href={localePath(locale, `/robots/${robot.slug}`)}
      className="press-card group flex h-full flex-col border border-line bg-surface hover:border-amber/60"
    >
      <div className="relative flex h-56 items-center justify-center overflow-hidden bg-raise">
        {product ? (
          <Image
            src={product}
            alt={`${robot.model} ${robot.kind}`}
            className="h-48 w-auto object-contain transition-transform duration-500 group-hover:scale-[1.04]"
            sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 90vw"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-fog">
            <LogoMark className="h-10 w-10 opacity-25" />
            <span className="tag">
              {strings.photoPlaceholder}
            </span>
          </div>
        )}
        <span className="stencil absolute left-4 top-4 text-amber">
          {robot.model}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className="stencil text-fog">{robot.kind}</p>
        {/* two-line slot keeps the pitch starting at the same baseline on every card */}
        <p className="display text-xl text-snow sm:min-h-[3.5rem]">
          {robot.tagline}
        </p>
        <ul className="space-y-1.5">
          {robot.highlights.map((h) => (
            <li key={h} className="flex gap-2.5 text-sm leading-snug text-fog">
              <span
                className="mt-[calc(0.5lh-2px)] h-1 w-1 shrink-0 bg-amber"
                aria-hidden="true"
              />
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-4 border-t border-line pt-4">
          <span className="min-w-0 font-mono text-sm text-snow">
            {lead.value}
            <span className="ml-1 text-xs text-fog">{lead.unit} {lead.label}</span>
          </span>
          <span className="stencil shrink-0 whitespace-nowrap text-amber transition-transform duration-300 group-hover:translate-x-1">
            {strings.view}
          </span>
        </div>
      </div>
    </Link>
  );
}
