// Where the effect editor's suggestion list goes: beside the caret's line and
// inside the editor's box, which the Terminal panel would otherwise clip.

export interface CaretLine {
  /** The line's top and bottom, in px from the top of the box. */
  top: number;
  bottom: number;
}

export type ListPlace = ({ top: number } | { bottom: number }) & { maxHeight: number };

/** Under the line when the list fits there, over it when only that side has
 *  the room, else on the roomier side and no taller than that room. */
export function placeBesideCaret(caret: CaretLine, boxHeight: number, listHeight: number): ListPlace {
  const lineTop = Math.min(boxHeight, Math.max(0, caret.top));
  const lineBottom = Math.min(boxHeight, Math.max(0, caret.bottom));
  const below = boxHeight - lineBottom;
  const above = lineTop;
  const under = below >= listHeight || (above < listHeight && below >= above);
  return under ? { top: lineBottom, maxHeight: below } : { bottom: boxHeight - lineTop, maxHeight: above };
}

const MIRRORED = [
  "box-sizing",
  "font-family",
  "font-size",
  "font-weight",
  "font-style",
  "font-variant-ligatures",
  "letter-spacing",
  "word-spacing",
  "line-height",
  "tab-size",
  "text-indent",
  "text-transform",
  "padding-top",
  "padding-right",
  "padding-bottom",
  "padding-left",
  "border-top-width",
  "border-right-width",
  "border-bottom-width",
  "border-left-width",
  "border-style",
] as const;

/** The caret's line in `area`, in px from the top of its offset parent, found
 *  by laying the text before the caret out in a hidden copy of the textarea:
 *  a textarea doesn't say where its caret is drawn. */
export function caretLine(area: HTMLTextAreaElement, index: number): CaretLine {
  const style = getComputedStyle(area);
  const px = (v: string) => parseFloat(v) || 0;
  const mirror = document.createElement("div");
  for (const p of MIRRORED) mirror.style.setProperty(p, style.getPropertyValue(p));
  mirror.style.position = "absolute";
  mirror.style.visibility = "hidden";
  mirror.style.top = "0";
  mirror.style.left = "-9999px";
  mirror.style.whiteSpace = "pre-wrap";
  mirror.style.overflowWrap = "break-word";
  mirror.style.boxSizing = "border-box";
  mirror.style.width = `${area.clientWidth + px(style.borderLeftWidth) + px(style.borderRightWidth)}px`;
  mirror.textContent = area.value.slice(0, index);
  const mark = document.createElement("span");
  mark.textContent = String.fromCharCode(0x200b);
  mirror.append(mark);
  document.body.append(mirror);
  const lineHeight = px(style.lineHeight) || mark.offsetHeight || px(style.fontSize) * 1.4 || 16;
  const top = area.offsetTop + px(style.borderTopWidth) + mark.offsetTop - area.scrollTop;
  mirror.remove();
  return { top, bottom: top + lineHeight };
}
