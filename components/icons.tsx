/* The site's icons: one 16px grid, one 1.75 stroke, round joins, drawn in
   the text colour. Decorative by default (aria-hidden); the control around
   an icon carries the name. These replace arrow and symbol characters, which
   change shape with the font and the platform. */

type IconProps = { className?: string; size?: number };

function Icon({
  className,
  size = 16,
  children,
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.75 8h10.5M9 3.75 13.25 8 9 12.25" />
    </Icon>
  );
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 2.75v10.5M3.75 9 8 13.25 12.25 9" />
    </Icon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m3.5 3.5 9 9M12.5 3.5l-9 9" />
    </Icon>
  );
}

/** `draw` strokes the tick in once (see .c-check-draw): for the moment a
 *  quote request is sent, nowhere else. */
export function CheckIcon({ draw, className, ...props }: IconProps & { draw?: boolean }) {
  return (
    <Icon {...props} className={draw ? `c-check-draw ${className ?? ""}` : className}>
      <path d="m2.75 8.5 3.5 3.5 7-8" pathLength={1} />
    </Icon>
  );
}

/** Solid, so it reads as "play" at a glance on a busy poster. */
export function PlayIcon({ className, size = 16 }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 2.9v10.2a.6.6 0 0 0 .92.5l8-5.1a.6.6 0 0 0 0-1L5.92 2.4A.6.6 0 0 0 5 2.9Z" />
    </svg>
  );
}

export function PauseIcon({ className, size = 16 }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <rect x="3.5" y="2.5" width="3" height="11" rx="0.6" />
      <rect x="9.5" y="2.5" width="3" height="11" rx="0.6" />
    </svg>
  );
}

export function GridIcon({ className, size = 14 }: IconProps) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M1 1h4v4H1zM6 1h4v4H6zM11 1h4v4h-4zM1 6h4v4H1zM6 6h4v4H6zM11 6h4v4h-4zM1 11h4v4H1zM6 11h4v4H6zM11 11h4v4h-4z" />
    </svg>
  );
}

/** Link text followed by a drawn arrow. Copy that ends in an arrow character
 *  ("Compare all six →") keeps its words and loses the character. The arrow
 *  is tied to the last word, so it never wraps onto a line of its own; Thai,
 *  which has no spaces to split at, wraps as the browser sees fit. */
export function Arrowed({ text, size }: { text: string; size?: number }) {
  const words = text.replace(/\s*→\s*$/, "");
  const cut = words.lastIndexOf(" ");
  return (
    <>
      {cut > 0 && words.slice(0, cut + 1)}
      <span className={cut > 0 ? "whitespace-nowrap" : undefined}>
        {cut > 0 ? words.slice(cut + 1) : words}
        {" "}
        <ArrowRightIcon size={size} className="inline-block align-[-2px]" />
      </span>
    </>
  );
}
