/**
 * Plain section heading: a quiet number set inline with the title, instead
 * of a tracked-out uppercase eyebrow label above it.
 */
export function SectionHeading({
  index,
  title,
  className = "",
  style,
  numberStyle,
}: {
  index: string;
  title: string;
  className?: string;
  style?: React.CSSProperties;
  numberStyle?: React.CSSProperties;
}) {
  return (
    <h2
      className={`flex items-baseline gap-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl ${className}`}
      style={style}
    >
      <span
        className="text-base font-normal tabular-nums text-muted sm:text-lg"
        style={numberStyle}
        aria-hidden="true"
      >
        {index}
      </span>
      {title}
    </h2>
  );
}
