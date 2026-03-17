import type { ReactNode } from "react";

export function Panel(props: {
  title?: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={`min-w-0 overflow-hidden rounded-3xl border border-stone-800 bg-stone-900/70 p-5 shadow-xl shadow-black/10 ${props.className ?? ""}`}
    >
      {props.eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
          {props.eyebrow}
        </p>
      ) : null}
      {props.title ? <h2 className="mt-1 text-xl font-semibold text-stone-50">{props.title}</h2> : null}
      <div className={`${props.title || props.eyebrow ? "mt-4 " : ""}min-w-0`}>{props.children}</div>
    </article>
  );
}
