// The suggestions under the prompt or editor: a listbox the keyboard drives
// from the field (which keeps focus), and the mouse can pick from.

import { React, api } from "../rt";
import type { ListPlace } from "./place-list";
import type { Suggestion } from "./suggest";

const VISIBLE = 8;
const ROW = 20;
/** The list's tallest, before any room it is placed in cuts it shorter. */
export const LIST_MAX_HEIGHT = VISIBLE * ROW + 4;

export function SuggestionList(props: {
  id: string;
  items: readonly Suggestion[];
  selected: number;
  /** Which side of its container the list sits on, or a place inside it. */
  side: "above" | "below" | ListPlace;
  onPick(index: number): void;
}) {
  const t = api.ui.tokens;
  const tr = api.i18n.useT();
  const list = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${props.selected}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [props.selected]);
  const detail = props.items[props.selected]?.detail;
  const place =
    props.side === "above" ? { bottom: "100%" } : props.side === "below" ? { top: "100%" } : { ...props.side, maxHeight: Math.min(LIST_MAX_HEIGHT, props.side.maxHeight) };
  return (
    <div
      ref={list}
      id={props.id}
      role="listbox"
      aria-label={tr("Suggestions")}
      onMouseDown={(e) => e.preventDefault()}
      className="rounded-md border border-border bg-surface-2"
      style={{
        position: "absolute",
        left: 8,
        zIndex: 10,
        minWidth: 220,
        maxWidth: "calc(100% - 16px)",
        maxHeight: LIST_MAX_HEIGHT,
        ...place,
        overflowY: "auto",
        boxShadow: t.shadowMenu,
        fontFamily: t.fontCode,
        fontSize: t.textSm,
        padding: 2,
      }}
    >
      {props.items.map((item, i) => (
        <div
          key={`${item.label}-${i}`}
          id={`${props.id}-${i}`}
          data-index={i}
          role="option"
          aria-selected={i === props.selected}
          onClick={() => props.onPick(i)}
          style={{
            display: "flex",
            gap: 12,
            alignItems: "baseline",
            height: ROW,
            lineHeight: `${ROW}px`,
            padding: "0 6px",
            borderRadius: 3,
            cursor: "pointer",
            whiteSpace: "nowrap",
            background: i === props.selected ? t.surface4 : "transparent",
            color: t.textPrimary,
          }}
        >
          <span>{item.label}</span>
        </div>
      ))}
      {detail && (
        <div style={{ borderTop: `1px solid ${t.borderSubtle}`, marginTop: 2, padding: "3px 6px", color: t.textMuted, whiteSpace: "normal" }}>
          {detail}
        </div>
      )}
    </div>
  );
}
