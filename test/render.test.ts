// A photo rendered for a script or an endpoint, through core's headless
// render, which stops partway through a photo when its signal fires
// (Safelight 3.2.10) and resolves with the photos finished by then.

import { describe, expect, it, vi } from "vitest";
import type { CatalogPhoto, RenderedPhoto, SafelightAPI } from "../src/safelight";
import { renderPhoto } from "../src/services";

const photo = { id: "a", filename: "a.NEF", folder: "" } as CatalogPhoto;
const blob = new Blob([new Uint8Array([1])], { type: "image/png" });

function core(result: (signal: AbortSignal | undefined) => RenderedPhoto[]) {
  const renderPhotos = vi.fn<SafelightAPI["export"]["renderPhotos"]>(async (_photos, _settings, _progress, options) =>
    result(options?.signal),
  );
  return { api: { export: { renderPhotos } }, renderPhotos };
}

describe("renderPhoto", () => {
  it("hands core the stop signal, without the export processors", async () => {
    const stop = new AbortController();
    const { api, renderPhotos } = core(() => [{ photo, blob, width: 1, height: 1 }]);
    expect(await renderPhoto(api, photo, { format: "image/png" }, stop.signal)).toBe(blob);
    expect(renderPhotos.mock.calls[0][3]).toEqual({ processors: false, signal: stop.signal });
  });

  it("says it was stopped when core stopped partway through the photo", async () => {
    const stop = new AbortController();
    const { api } = core(() => {
      stop.abort();
      return [];
    });
    await expect(renderPhoto(api, photo, {}, stop.signal)).rejects.toMatchObject({ name: "AbortError" });
  });

  it("says it couldn't render a photo core couldn't decode", async () => {
    const { api } = core(() => [{ photo, blob: null, width: 0, height: 0 }]);
    await expect(renderPhoto(api, photo, {}, new AbortController().signal)).rejects.toThrow("Safelight couldn't render the photo");
  });
});
