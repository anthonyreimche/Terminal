// window.safelightTerminal: the console's lines for a program driving the app
// (the Developer Tools rig), there only while Developer Tools is on.

import { describe, expect, it } from "vitest";
import { exposeWhileDevtools, type AutomationTarget } from "../src/automation";
import { Terminal } from "../src/console/terminal";
import type { RegisteredCommand } from "../src/safelight";

const DEV: RegisteredCommand = {
  name: "dev",
  summary: "developer checks",
  usage: ["dev health"],
  examples: [],
  subcommands: [],
  extensionId: "safelight.devtools",
};
const GMIC: RegisteredCommand = { ...DEV, name: "gmic", extensionId: "gmic" };

function commandsOf(initial: RegisteredCommand[]) {
  let list = initial;
  const listeners = new Set<() => void>();
  return {
    list: () => list,
    subscribe: (cb: () => void) => {
      listeners.add(cb);
      return () => void listeners.delete(cb);
    },
    set(next: RegisteredCommand[]) {
      list = next;
      for (const l of [...listeners]) l();
    },
    listening: () => listeners.size,
  };
}

const echo = new Terminal({ echo: { summary: "", usage: "echo", run: (ctx, words) => ctx.print(words.join(" ")) } });

describe("exposeWhileDevtools", () => {
  it("puts run on the window while a Developer Tools command is registered", async () => {
    const target: AutomationTarget = {};
    exposeWhileDevtools(commandsOf([GMIC, DEV]), echo, target);
    expect(target.safelightTerminal).toBeDefined();
    expect(await target.safelightTerminal?.run("echo hi")).toMatchObject({ ok: true, text: "hi" });
  });

  it("puts nothing on the window without Developer Tools", () => {
    const target: AutomationTarget = {};
    exposeWhileDevtools(commandsOf([GMIC]), echo, target);
    expect("safelightTerminal" in target).toBe(false);
  });

  it("follows Developer Tools being turned on and off", () => {
    const target: AutomationTarget = {};
    const commands = commandsOf([]);
    exposeWhileDevtools(commands, echo, target);
    commands.set([DEV]);
    expect(target.safelightTerminal).toBeDefined();
    commands.set([GMIC]);
    expect("safelightTerminal" in target).toBe(false);
  });

  it("takes the entry away and stops listening when stopped", () => {
    const target: AutomationTarget = {};
    const commands = commandsOf([DEV]);
    const stop = exposeWhileDevtools(commands, echo, target);
    stop();
    expect("safelightTerminal" in target).toBe(false);
    expect(commands.listening()).toBe(0);
  });
});
