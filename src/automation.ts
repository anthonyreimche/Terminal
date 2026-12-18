// The console for a program driving the app, such as the Developer Tools rig
// over the Chrome DevTools protocol: `window.safelightTerminal.run(line)`
// runs a line as if typed and answers with its text. It is there only while
// Developer Tools is on, read from one of its commands being registered, so
// an app without it puts nothing on the window.

import type { RunOutcome, Terminal } from "./console/terminal";
import type { CommandsAPI } from "./safelight";

export const DEVTOOLS_ID = "safelight.devtools";

export interface TerminalAutomation {
  run(line: string): Promise<RunOutcome>;
}

export interface AutomationTarget {
  safelightTerminal?: TerminalAutomation;
}

/** Keep `run` on `target` while Developer Tools has a command registered.
 *  Returns the call that takes it away and stops following. */
export function exposeWhileDevtools(
  commands: Pick<CommandsAPI, "list" | "subscribe">,
  terminal: Pick<Terminal, "run">,
  target: AutomationTarget,
): () => void {
  const entry: TerminalAutomation = { run: (line) => terminal.run(line) };
  const sync = () => {
    if (commands.list().some((c) => c.extensionId === DEVTOOLS_ID)) target.safelightTerminal = entry;
    else delete target.safelightTerminal;
  };
  const unsubscribe = commands.subscribe(sync);
  sync();
  return () => {
    unsubscribe();
    delete target.safelightTerminal;
  };
}
