/**
 * Zero-dependency interactive prompts built on raw-mode stdin + ANSI escapes.
 * The key-reduction logic is pure so it can be unit tested without a TTY.
 */

export interface Choice {
  label: string;
  hint?: string;
}

export type KeyName = "up" | "down" | "left" | "right" | "space" | "enter" | "cancel" | "toggle-all" | "other" | "none";

export function classifyKey(input: string): KeyName {
  if (input === "\x1b[A" || input === "\x1bOA") return "up";
  if (input === "\x1b[B" || input === "\x1bOB") return "down";
  if (input === "\x1b[D" || input === "\x1bOD") return "left";
  if (input === "\x1b[C" || input === "\x1bOC") return "right";
  if (input === " ") return "space";
  if (input === "\r" || input === "\n") return "enter";
  if (input === "\x03" || input === "\x1b") return "cancel";
  if (input === "a" || input === "A") return "toggle-all";
  return input.length === 1 ? "other" : "none";
}

export interface MultiState {
  index: number;
  checked: boolean[];
}

export function reduceMulti(state: MultiState, key: KeyName, count: number): { state: MultiState; done?: "submit" | "cancel" } {
  const { index, checked } = state;
  switch (key) {
    case "up":
      return { state: { ...state, index: (index - 1 + count) % count } };
    case "down":
      return { state: { ...state, index: (index + 1) % count } };
    case "space": {
      const next = [...checked];
      next[index] = !next[index];
      return { state: { ...state, checked: next } };
    }
    case "toggle-all": {
      const all = checked.every(Boolean);
      return { state: { ...state, checked: checked.map(() => !all) } };
    }
    case "enter":
      if (!checked.some(Boolean)) return { state };
      return { state, done: "submit" };
    case "cancel":
      return { state, done: "cancel" };
    default:
      return { state };
  }
}

export function reduceSingle(state: { index: number }, key: KeyName, count: number): { state: { index: number }; done?: "submit" | "cancel" } {
  switch (key) {
    case "up":
      return { state: { index: (state.index - 1 + count) % count } };
    case "down":
      return { state: { index: (state.index + 1) % count } };
    case "enter":
      return { state, done: "submit" };
    case "cancel":
      return { state, done: "cancel" };
    default:
      return { state };
  }
}

const HIDE_CURSOR = "\x1b[?25l";
const SHOW_CURSOR = "\x1b[?25h";
const CLEAR_LINE = "\x1b[2K";

class Frame {
  private lines = 0;

  draw(lines: string[]) {
    let out = "";
    if (this.lines > 0) out += `\x1b[${this.lines}A`;
    out += "\r";
    for (const line of lines) out += CLEAR_LINE + line + "\n";
    if (lines.length < this.lines) {
      // clear leftover lines from the previous frame
      for (let i = 0; i < this.lines - lines.length; i++) out += CLEAR_LINE + "\n";
      out += `\x1b[${this.lines - lines.length}A`;
    }
    process.stdout.write(out);
    this.lines = lines.length;
  }

  end() {
    process.stdout.write(SHOW_CURSOR);
  }
}

async function withRawInput(onKey: (key: KeyName, raw: string) => void): Promise<void> {
  const stdin = process.stdin;
  if (!stdin.isTTY || typeof (stdin as any).setRawMode !== "function") {
    throw new Error("interactive mode needs a TTY; pass skill names / --pack flags instead");
  }
  const prevRaw = (stdin as any).isRaw;
  (stdin as any).setRawMode(true);
  stdin.resume();
  process.stdout.write(HIDE_CURSOR);

  return new Promise<void>((resolve) => {
    const onData = (chunk: Buffer | string) => {
      const raw = typeof chunk === "string" ? chunk : chunk.toString("utf8");
      // Handle pasted/multiple sequences leniently: take first complete token.
      let token = raw;
      if (raw.startsWith("\x1b[") && raw.length > 3) token = raw.slice(0, 3);
      onKey(classifyKey(token), raw);
    };
    const cleanup = () => {
      stdin.off("data", onData);
      if (typeof (stdin as any).setRawMode === "function") (stdin as any).setRawMode(!!prevRaw);
      stdin.pause();
    };
    (stdin as any).__pickerCleanup = cleanup;
    stdin.on("data", onData);
    void resolve;
  });
}

function releaseRawInput() {
  const cleanup = (process.stdin as any).__pickerCleanup as undefined | (() => void);
  if (cleanup) {
    cleanup();
    (process.stdin as any).__pickerCleanup = undefined;
  }
}

/** Multi-select checklist. Space toggles, `a` toggles all, Enter submits, Esc/Ctrl-C cancels. */
export async function multiSelect(message: string, choices: Choice[], initialChecked: boolean[] = []): Promise<number[] | null> {
  let state: MultiState = { index: 0, checked: choices.map((_, i) => !!initialChecked[i]) };
  const frame = new Frame();
  const draw = () => {
    const lines = [`? ${message}`, "  (space toggle · a all · enter confirm · esc cancel)"];
    choices.forEach((c, i) => {
      const cursor = i === state.index ? "\x1b[36m❯\x1b[0m" : " ";
      const box = state.checked[i] ? "\x1b[32m◉\x1b[0m" : "◯";
      lines.push(`  ${cursor} ${box} ${c.label}${c.hint ? `  \x1b[2m${c.hint}\x1b[0m` : ""}`);
    });
    frame.draw(lines);
  };
  draw();

  return new Promise<number[] | null>((resolve, reject) => {
    withRawInput((key) => {
      const res = reduceMulti(state, key, choices.length);
      state = res.state;
      if (res.done === "submit") {
        frame.end();
        releaseRawInput();
        process.stdout.write("\n");
        resolve(state.checked.flatMap((c, i) => (c ? [i] : [])));
      } else if (res.done === "cancel") {
        frame.end();
        releaseRawInput();
        process.stdout.write("\n");
        resolve(null);
      } else {
        draw();
      }
    }).catch(reject);
  });
}

/** Single-select list. Enter submits, Esc/Ctrl-C cancels. */
export async function singleSelect(message: string, choices: Choice[], initialIndex = 0): Promise<number | null> {
  let state = { index: Math.max(0, Math.min(initialIndex, choices.length - 1)) };
  const frame = new Frame();
  const draw = () => {
    const lines = [`? ${message}`, "  (↑/↓ move · enter confirm · esc cancel)"];
    choices.forEach((c, i) => {
      const cursor = i === state.index ? "\x1b[36m❯\x1b[0m" : " ";
      lines.push(`  ${cursor} ${c.label}${c.hint ? `  \x1b[2m${c.hint}\x1b[0m` : ""}`);
    });
    frame.draw(lines);
  };
  draw();

  return new Promise<number | null>((resolve, reject) => {
    withRawInput((key) => {
      const res = reduceSingle(state, key, choices.length);
      state = res.state;
      if (res.done === "submit") {
        frame.end();
        releaseRawInput();
        process.stdout.write("\n");
        resolve(state.index);
      } else if (res.done === "cancel") {
        frame.end();
        releaseRawInput();
        process.stdout.write("\n");
        resolve(null);
      } else {
        draw();
      }
    }).catch(reject);
  });
}
