import { describe, expect, test } from "bun:test";
import { classifyKey, reduceMulti, reduceSingle } from "../src/picker.ts";

describe("classifyKey", () => {
  test("maps arrows, space, enter, cancel", () => {
    expect(classifyKey("\x1b[A")).toBe("up");
    expect(classifyKey("\x1b[B")).toBe("down");
    expect(classifyKey(" ")).toBe("space");
    expect(classifyKey("\r")).toBe("enter");
    expect(classifyKey("\n")).toBe("enter");
    expect(classifyKey("\x03")).toBe("cancel");
    expect(classifyKey("\x1b")).toBe("cancel");
    expect(classifyKey("a")).toBe("toggle-all");
    expect(classifyKey("x")).toBe("other");
  });
});

describe("reduceMulti", () => {
  const base = { index: 0, checked: [false, false, false] };

  test("wraps around on up/down", () => {
    expect(reduceMulti(base, "up", 3).state.index).toBe(2);
    expect(reduceMulti({ ...base, index: 2 }, "down", 3).state.index).toBe(0);
  });

  test("toggles the focused item with space", () => {
    const s = reduceMulti({ ...base, index: 1 }, "space", 3).state;
    expect(s.checked).toEqual([false, true, false]);
  });

  test("toggle-all checks everything, then clears everything", () => {
    const all = reduceMulti(base, "toggle-all", 3).state.checked;
    expect(all).toEqual([true, true, true]);
    const none = reduceMulti({ index: 0, checked: all }, "toggle-all", 3).state.checked;
    expect(none).toEqual([false, false, false]);
  });

  test("enter does not submit when nothing is checked", () => {
    expect(reduceMulti(base, "enter", 3).done).toBeUndefined();
    expect(reduceMulti({ ...base, checked: [false, true, false] }, "enter", 3).done).toBe("submit");
  });

  test("cancel reports done=cancel", () => {
    expect(reduceMulti(base, "cancel", 3).done).toBe("cancel");
  });
});

describe("reduceSingle", () => {
  test("wraps and submits/cancels", () => {
    expect(reduceSingle({ index: 0 }, "up", 4).state.index).toBe(3);
    expect(reduceSingle({ index: 3 }, "down", 4).state.index).toBe(0);
    expect(reduceSingle({ index: 1 }, "enter", 4).done).toBe("submit");
    expect(reduceSingle({ index: 1 }, "cancel", 4).done).toBe("cancel");
  });
});
