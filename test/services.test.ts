// What the panel shows of a stored value, over a stand-in for the API's own
// params: which values count as shown in other units, and which photo's are read.

import { describe, expect, it } from "vitest";
import type { LiveEffects } from "../src/effects/live";
import type { ParamDisplay, SafelightAPI } from "../src/safelight";
import { createServices } from "../src/services";

function shownOf(display: ParamDisplay | undefined, opts: { open?: boolean; bag?: Record<string, unknown>; fallback?: number | boolean } = {}) {
  const { open = true, bag = {}, fallback = 10 } = opts;
  const descriptor = { qualifiedKey: "x.s.k", default: fallback, display };
  const api = {
    params: {
      get: (key: string) => (key === "x.s.k" ? descriptor : undefined),
      format: (_key: string, v: number) => `<${v}>`,
    },
    stores: {
      useDevelopStore: { getState: () => ({ photoId: open ? "a" : null, params: {}, paramBag: bag }) },
      useCatalogStore: { getState: () => ({ photos: [{ id: "a" }], selectedIds: new Set(), activePhotoId: null }) },
    },
  } as unknown as SafelightAPI;
  const services = createServices(api, {} as LiveEffects, () => {}, () => {});
  return services.develop.shown("x.s.k");
}

describe("develop.shown", () => {
  it("gives the stored number and the panel's where the panel converts it", () => {
    expect(shownOf({ offset: -1 }, { bag: { "x.s.k": 7 } })).toEqual({ stored: 7, shown: "<7>" });
    expect(shownOf({ scale: 100, unit: "%" }, { bag: { "x.s.k": 0 } })).toEqual({ stored: 0, shown: "<0>" });
    expect(shownOf({ options: ["Off", "Colour"] }, { fallback: 1 })).toEqual({ stored: 1, shown: "<1>" });
  });

  it("is null where the panel shows the number as it is stored", () => {
    expect(shownOf(undefined)).toBeNull();
    expect(shownOf({ unit: "°", decimals: 1 })).toBeNull();
    expect(shownOf({ scale: 1, offset: 0 })).toBeNull();
    expect(shownOf({ scale: 100 }, { fallback: true })).toBeNull();
  });

  it("gives the default while no photo is open, not a value left from the last one", () => {
    expect(shownOf({ offset: -1 }, { open: false, bag: { "x.s.k": 7 } })).toEqual({ stored: 10, shown: "<10>" });
  });
});
