import type { ReactNode } from "react";
import type { ScreenId } from "../domain/query/queryState";
import { Panel } from "./Panel";

const SCREEN_ORDER: Array<{ id: ScreenId; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "data-types", label: "Data Types" },
  { id: "endpoints", label: "Endpoints" },
  { id: "flow-explorer", label: "Flow Explorer" },
  { id: "files", label: "Files" },
  { id: "findings", label: "Findings" }
];

export function AppShell(props: {
  currentScreen: ScreenId;
  onScreenChange: (screen: ScreenId) => void;
  loaderRegion: ReactNode;
  controlsRegion: ReactNode;
  summaryRegion: ReactNode;
  mainRegion: ReactNode;
  sideRegion: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.20),_transparent_32%),linear-gradient(180deg,_#0c0a09_0%,_#1c1917_48%,_#0c0a09_100%)]">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-8">
        <header className="grid gap-6 border-b border-stone-800 pb-8 xl:grid-cols-[280px_minmax(0,1fr)]">
          <Panel title="Privado JSON Viewer">
            <p className="text-sm leading-7 text-stone-300">
              Explore Privado scan results with screen-specific filters, navigation, and persistent
              detail views in a single client-side viewer.
            </p>
          </Panel>

          <div className="grid min-w-0 gap-4">
            <nav className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {SCREEN_ORDER.map((screen) => (
                <button
                  key={screen.id}
                  className={`rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
                    props.currentScreen === screen.id
                      ? "border-amber-400 bg-amber-300/10 text-amber-100"
                      : "border-stone-800 bg-stone-900/60 text-stone-300 hover:border-stone-700"
                  }`}
                  onClick={() => props.onScreenChange(screen.id)}
                  type="button"
                >
                  {screen.label}
                </button>
              ))}
            </nav>
            {props.controlsRegion}
          </div>
        </header>

        <section className="grid gap-6 py-8">
          <div className="grid min-w-0 gap-6">
            {props.summaryRegion}
            {props.mainRegion}
          </div>

          {props.loaderRegion || props.sideRegion ? (
            <div className="grid gap-6 xl:grid-cols-2">
              {props.loaderRegion ? <div className="grid min-w-0 gap-6">{props.loaderRegion}</div> : null}
              {props.sideRegion ? <div className="grid min-w-0 gap-6">{props.sideRegion}</div> : null}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
