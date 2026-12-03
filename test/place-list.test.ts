// Where the editor's suggestion list sits beside the caret's line.

import { describe, expect, it } from "vitest";
import { placeBesideCaret } from "../src/console/place-list";

describe("placeBesideCaret", () => {
  it("puts the list under the caret's line when it fits there", () => {
    expect(placeBesideCaret({ top: 20, bottom: 36 }, 300, 120)).toEqual({ top: 36, maxHeight: 264 });
  });

  it("puts it over the line when only that side has the room", () => {
    expect(placeBesideCaret({ top: 200, bottom: 216 }, 260, 120)).toEqual({ bottom: 60, maxHeight: 200 });
  });

  it("takes the roomier side, no taller than that room, when neither fits", () => {
    expect(placeBesideCaret({ top: 30, bottom: 46 }, 120, 200)).toEqual({ top: 46, maxHeight: 74 });
    expect(placeBesideCaret({ top: 80, bottom: 96 }, 120, 200)).toEqual({ bottom: 40, maxHeight: 80 });
  });

  it("keeps the list inside the box when the caret's line is scrolled out of view", () => {
    expect(placeBesideCaret({ top: -60, bottom: -44 }, 300, 120)).toEqual({ top: 0, maxHeight: 300 });
    expect(placeBesideCaret({ top: 400, bottom: 416 }, 300, 120)).toEqual({ bottom: 0, maxHeight: 300 });
  });
});
