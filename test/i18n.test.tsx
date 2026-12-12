// The Terminal in the interface's language (Safelight 3.2.11, #326). Its panel
// text is keyed by the English and read through api.i18n; what it registers
// (the panels' titles, the shortcut, Preferences ▸ Terminal) Safelight
// translates under the same keys. Commands, their output and help stay
// English: they are the command language. Every locale file translates every
// key the extension shows.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import manifest from "../safelight.json";
import { ENGINES } from "../src/effects/engines";
import { EFFECTS_PANEL_ID, PANEL_ID, activate, deactivate } from "../src/index";
import { React } from "../src/rt";
import { fakeApi } from "./support/fake-api";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LOCALES = join(ROOT, "locales");
const locale = (code: string): Record<string, string> => JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) =>
  [...text.matchAll(/\{\{|\}\}|\{(\w+)\}/g)]
    .map((m) => m[1])
    .filter(Boolean)
    .sort();

const WARM = { name: "Warm", kind: "glsl", source: ENGINES.glsl.template };

afterEach(() => {
  cleanup();
  deactivate();
});

async function enter(input: HTMLElement, text: string) {
  fireEvent.change(input, { target: { value: text } });
  await act(async () => {
    fireEvent.keyDown(input, { key: "Enter" });
  });
}

async function click(el: HTMLElement) {
  await act(async () => {
    fireEvent.click(el);
  });
}

function start(settings: Record<string, unknown> = {}, language?: { language: string; messages: Record<string, string> }) {
  const rig = fakeApi(settings, language);
  activate(rig.api, () => null);
  const panel = (id: string) => {
    const c = rig.panels.find((p) => p.id === id);
    if (!c) throw new Error(`no panel ${id}`);
    return React.createElement(c.component);
  };
  return { rig, panel };
}

/** Keys the source passes to t() as a literal: the states a render here can't
 *  reach (a running command, a refused address) are covered by these. */
function literalKeys(): Set<string> {
  const keys = new Set<string>();
  const files = readdirSync(join(ROOT, "src"), { recursive: true, encoding: "utf8" }).filter(
    (f) => /\.tsx?$/.test(f) && !f.endsWith(".d.ts"),
  );
  for (const file of files) {
    const text = readFileSync(join(ROOT, "src", file), "utf8");
    for (const m of text.matchAll(/\b(?:t|tr)\(\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')/g)) {
      keys.add(m[1] !== undefined ? JSON.parse(`"${m[1]}"`) : m[2].replace(/\\'/g, "'"));
    }
  }
  return keys;
}

/** Every key the Terminal shows: what it registers, what its panels ask for in
 *  the states they have, and every literal key in its source. */
async function shownKeys(): Promise<Set<string>> {
  const keys = literalKeys();
  const { rig, panel } = start({ effects: [WARM] });
  for (const p of rig.panels) keys.add(p.title);
  for (const k of rig.keybindings) keys.add(k.label);
  for (const s of rig.settingsContributions) {
    if (s.title) keys.add(s.title);
    for (const f of s.fields) {
      keys.add(f.label);
      if (f.hint) keys.add(f.hint);
    }
  }
  keys.add(manifest.name);

  render(panel(EFFECTS_PANEL_ID));
  cleanup();
  const empty = start();
  render(empty.panel(EFFECTS_PANEL_ID));
  cleanup();

  render(panel(PANEL_ID));
  const command = () => screen.getByLabelText("Command") as HTMLInputElement;
  command().focus();
  fireEvent.input(command(), { target: { value: "fx ", selectionStart: 3, selectionEnd: 3 } });
  await enter(command(), "fx new Glow");
  await click(screen.getByText("Save"));
  await enter(command(), "fx edit glow");
  await click(screen.getByText("Close"));
  await enter(command(), "fx new Post --js");
  await click(screen.getByText("Discard"));
  await enter(command(), "api new Up https://api.example.com/v1");
  const source = screen.getByLabelText("Send the photo as") as HTMLSelectElement;
  for (const send of ["json-base64", "body", "multipart"]) fireEvent.change(source, { target: { value: send } });
  fireEvent.change(screen.getByLabelText("The answer is"), { target: { value: "json" } });
  fireEvent.change(screen.getByLabelText("Other fields"), { target: { value: "no colon" } });
  fireEvent.change(screen.getByLabelText("Other headers"), { target: { value: ": x" } });
  await click(screen.getByText("Save"));
  for (const k of rig.asked) keys.add(k);
  for (const k of empty.rig.asked) keys.add(k);
  return keys;
}

describe("the Terminal in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES)
      .map((f) => f.replace(/\.json$/, ""))
      .sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", async () => {
    const keys = [...(await shownKeys())].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels the console in the language in use, and keeps the commands and their output English", async () => {
    const fr = locale("fr");
    const { panel } = start({}, { language: "fr", messages: fr });
    render(panel(PANEL_ID));
    const input = screen.getByLabelText(fr.Command);
    expect(screen.getByRole("log").textContent).toBe(fr["Terminal. Type help for the commands; Tab takes a suggestion."]);
    await enter(input, "nosuchcommand");
    expect(screen.getByRole("log").textContent).toContain("nosuchcommand");
    expect(screen.getByRole("log").textContent).not.toContain(fr.Command);
  });

  it("sets up an endpoint in the language in use, its errors too", async () => {
    const zh = locale("zh-Hans");
    const { panel } = start({}, { language: "zh-Hans", messages: zh });
    render(panel(PANEL_ID));
    await enter(screen.getByLabelText(zh.Command), "api new Up ftp://x");
    expect((screen.getByLabelText(zh["Address"]) as HTMLInputElement).title).toContain("{{filename}}");
    await click(screen.getByText(zh.Save));
    expect(screen.getByRole("status").textContent).toContain(zh["The address must start with http:// or https://"]);
  });

  it("titles Script Effects and its Amount in the language in use, and keeps Undo's step names in English", () => {
    const de = locale("de");
    const { panel, rig } = start({ effects: [WARM] }, { language: "de", messages: de });
    const { container } = render(panel(EFFECTS_PANEL_ID));
    expect((container.firstElementChild as HTMLElement).dataset.panel).toBe(de["Script Effects"]);
    const amount = rig.sliders.filter((s) => s.label === de.Amount).at(-1)!;
    act(() => amount.onCommit?.());
    expect(rig.commits).toEqual(["Terminal: Warm"]);
  });
});
