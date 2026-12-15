"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/section-heading";
import { playHoverTick } from "@/lib/audio";
import { stackAlso, stackColumns, stackGroups } from "@/lib/site";

/**
 * Stack matrix: tools down the side, the work they shipped in across the
 * top, an LED-style dot wherever a tool was really used. Hover a tool to
 * light its row, or a project to light its column. The dots "power on"
 * once when the section first scrolls into view.
 */
export function Skills() {
  const gridRef = useRef<HTMLDivElement>(null);
  const [powered, setPowered] = useState(false);
  // After the one-off power-on cascade, drop the stagger so hover is instant.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!powered) return;
    const id = window.setTimeout(() => setSettled(true), 1600);
    return () => window.clearTimeout(id);
  }, [powered]);
  const [tool, setTool] = useState<string | null>(null);
  const [col, setCol] = useState<string | null>(null);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = window.setTimeout(() => setPowered(true), 0);
      return () => window.clearTimeout(id);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPowered(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const allTools = stackGroups.flatMap((g) => g.tools);
  const activeTool = allTools.find((t) => t.name === tool) ?? null;
  const activeCol = stackColumns.find((c) => c.id === col) ?? null;
  const colTools = activeCol
    ? allTools.filter((t) => t.usedIn.includes(activeCol.id))
    : [];

  const caption = activeTool
    ? `${activeTool.name}: used in ${activeTool.usedIn
        .map((id) => stackColumns.find((c) => c.id === id)?.label)
        .join(", ")}.`
    : activeCol
      ? `${activeCol.label}: ${colTools.map((t) => t.name).join(", ")}.`
      : "Hover or tap a tool or a project.";

  const gridCols = `minmax(6.5rem, 1.4fr) repeat(${stackColumns.length}, minmax(1.75rem, 1fr))`;
  let rowIndex = 0;

  return (
    <section
      id="skills"
      className="w-full scroll-mt-16 border-t border-border/70 px-6 py-24 sm:px-10 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <SectionHeading index="03" title="What I build with" />
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              No skill bars. Each dot is a tool I actually used in that project.
            </p>
          </div>
          <p
            aria-live="polite"
            className="min-h-[2.5rem] max-w-md text-sm leading-relaxed text-foreground lg:text-right"
          >
            {caption}
          </p>
        </div>

        <div
          ref={gridRef}
          role="table"
          aria-label="Tools and the projects they were used in"
          onPointerLeave={() => {
            setTool(null);
            setCol(null);
          }}
          className="mt-12 grid text-sm"
          style={{ gridTemplateColumns: gridCols }}
        >
          {/* Column headers */}
          <div role="row" className="contents">
            <div role="columnheader" className="sticky top-16 z-10 border-b border-border bg-background" />
            {stackColumns.map((c) => {
              const lit =
                col === c.id || (activeTool?.usedIn.includes(c.id) ?? false);
              const cls = `flex h-24 items-end justify-center border-b border-border pb-3 text-xs transition-colors md:h-auto md:pt-2 ${
                lit ? "text-foreground" : "text-muted"
              }`;
              const inner = (
                <span className="[writing-mode:vertical-rl] rotate-180 whitespace-nowrap md:[writing-mode:horizontal-tb] md:rotate-0">
                  {c.short}
                </span>
              );
              return (
                <div
                  key={c.id}
                  role="columnheader"
                  className="sticky top-16 z-10 bg-background"
                  onPointerEnter={() => {
                    setCol(c.id);
                    setTool(null);
                    playHoverTick();
                  }}
                  title={c.label}
                >
                  {c.slug ? (
                    <Link
                      href={`/projects/${c.slug}`}
                      className={`${cls} hover:text-accent`}
                    >
                      {inner}
                    </Link>
                  ) : (
                    <div className={cls}>{inner}</div>
                  )}
                </div>
              );
            })}
          </div>

          {stackGroups.map((g) => (
            <Fragment key={g.group}>
              <div role="row" className="contents">
                <div
                  role="rowheader"
                  className="col-span-full pt-5 pb-1.5 text-xs text-muted"
                  style={{ gridColumn: "1 / -1" }}
                >
                  {g.group}
                </div>
              </div>
              {g.tools.map((t) => {
                const r = rowIndex++;
                const rowLit = tool === t.name;
                return (
                  <div
                    key={t.name}
                    role="row"
                    className="contents"
                    onPointerEnter={() => {
                      if (tool !== t.name) playHoverTick();
                      setTool(t.name);
                      setCol(null);
                    }}
                  >
                    <div
                      role="rowheader"
                      className={`flex items-center border-b border-border/60 py-1.5 pr-3 transition-colors ${
                        rowLit
                          ? "text-foreground"
                          : tool || col
                            ? "text-muted"
                            : "text-foreground/85"
                      }`}
                    >
                      {t.name}
                    </div>
                    {stackColumns.map((c, ci) => {
                      const used = t.usedIn.includes(c.id);
                      const focus = rowLit || col === c.id;
                      const dim = (tool || col) && !focus;
                      return (
                        <div
                          key={c.id}
                          role="cell"
                          aria-label={
                            used ? `${t.name} used in ${c.label}` : undefined
                          }
                          className={`flex items-center justify-center border-b border-border/60 transition-colors ${
                            focus ? "bg-foreground/[0.035]" : ""
                          }`}
                        >
                          {used ? (
                            <span
                              className="block h-2.5 w-2.5 rounded-[2px] bg-accent transition-[opacity,transform,box-shadow] duration-300"
                              style={{
                                transitionDelay:
                                  powered && !settled
                                    ? `${(r + ci) * 22}ms`
                                    : "0ms",
                                opacity: powered ? (dim ? 0.28 : 1) : 0.08,
                                transform: powered ? "scale(1)" : "scale(0.5)",
                                boxShadow:
                                  focus && powered
                                    ? "0 0 12px 1px var(--accent)"
                                    : "none",
                              }}
                            />
                          ) : (
                            <span className="block h-[3px] w-[3px] rounded-full bg-border" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </Fragment>
          ))}
        </div>

        <p className="mt-8 text-sm text-muted">Also: {stackAlso.join(", ")}.</p>
      </div>
    </section>
  );
}
