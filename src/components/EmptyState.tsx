import { Panel } from "./Panel";

export function EmptyState(props: { title: string; body: string }) {
  return (
    <Panel eyebrow="Empty State" title={props.title}>
      <p className="text-sm leading-7 text-stone-300">{props.body}</p>
    </Panel>
  );
}
