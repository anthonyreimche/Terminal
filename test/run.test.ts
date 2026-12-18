// Terminal.run: a line run as if typed, answered with what it printed, the
// structured result it gave and whether it worked, for a caller that reads
// the console as text (the Developer Tools rig).

import { describe, expect, it } from "vitest";
import { Terminal, type CommandTable } from "../src/console/terminal";

function table(): CommandTable {
  return {
    echo: { summary: "print the words", usage: "echo <words…>", run: (ctx, words) => ctx.print(words.join(" ")) },
    noted: {
      summary: "print with a note and a warning",
      usage: "noted",
      run: (ctx) => {
        ctx.info("working");
        ctx.print("done");
        ctx.error("careful");
      },
    },
    data: {
      summary: "give a result",
      usage: "data",
      run: (ctx) => {
        ctx.print("2 items");
        ctx.result({ items: 2 });
      },
    },
    fail: {
      summary: "throw",
      usage: "fail",
      run: () => {
        throw new Error("it broke");
      },
    },
  };
}

describe("Terminal.run", () => {
  it("answers with the command's output as text, the line echoed in the console as typed", async () => {
    const t = new Terminal(table());
    const outcome = await t.run("echo hello world");
    expect(outcome).toMatchObject({ ok: true, text: "hello world", json: null, error: null });
    expect(t.getSnapshot().lines.map((l) => `${l.kind}:${l.text}`)).toEqual(["input:echo hello world", "output:hello world"]);
  });

  it("keeps notes in the text and gives error lines apart, still ok when nothing threw", async () => {
    const outcome = await new Terminal(table()).run("noted");
    expect(outcome).toMatchObject({ ok: true, text: "working\ndone", error: "careful" });
  });

  it("hands back the structured result the command gave", async () => {
    const outcome = await new Terminal(table()).run("data");
    expect(outcome.json).toEqual({ items: 2 });
  });

  it("is not ok when the command throws, with its message as the error", async () => {
    const outcome = await new Terminal(table()).run("fail");
    expect(outcome).toMatchObject({ ok: false, error: "it broke" });
  });

  it("is not ok for a command nobody has", async () => {
    const outcome = await new Terminal(table()).run("nope");
    expect(outcome.ok).toBe(false);
    expect(outcome.error).toContain('Unknown command "nope"');
  });

  it("reports only the lines of its own run", async () => {
    const t = new Terminal(table());
    await t.run("echo first");
    expect((await t.run("echo second")).text).toBe("second");
  });

  it("says how long the line took in milliseconds", async () => {
    const outcome = await new Terminal(table()).run("echo x");
    expect(outcome.ms).toBeGreaterThanOrEqual(0);
    expect(Number.isFinite(outcome.ms)).toBe(true);
  });

  it("answers help as text", async () => {
    const outcome = await new Terminal(table()).run("help echo");
    expect(outcome).toMatchObject({ ok: true, text: "echo <words…>\nprint the words" });
  });
});
