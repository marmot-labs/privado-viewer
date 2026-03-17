import type { ReactNode } from "react";
import { Panel } from "../components/Panel";

export function ScreenScaffold(props: {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Panel eyebrow={props.eyebrow} title={props.title}>
      <p className="text-sm leading-7 text-stone-300">{props.description}</p>
      <div className="mt-5">{props.children}</div>
    </Panel>
  );
}
