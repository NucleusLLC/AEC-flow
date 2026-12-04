import { describe, expect, it } from "vitest";
import {
  DISMISSALS_PREF_KEY,
  MAX_DISMISSALS,
  deadlineAlertKey,
  isAlertKey,
  partitionDismissed,
  readDismissals,
  revisionAlertKey,
  withDismissal,
  withoutDismissals,
} from "./alert-dismissals";

describe("alert keys", () => {
  it("carry the id and the due date", () => {
    expect(revisionAlertKey({ permitId: "cmabc123", dueAt: "2026-12-05" })).toBe("rev:cmabc123:2026-12-05");
    expect(deadlineAlertKey({ id: "cmdl9", dueDate: "2026-12-07T00:00:00.000Z" })).toBe("dl:cmdl9:2026-12-07");
  });

  it("refuse anything we would not have issued", () => {
    expect(isAlertKey("rev:cmabc123:2026-12-05")).toBe(true);
    expect(isAlertKey("dl:cmdl9:2026-12-07")).toBe(true);
    expect(isAlertKey("rev:cmabc123")).toBe(false);
    expect(isAlertKey("xx:cmabc123:2026-12-05")).toBe(false);
    expect(isAlertKey("rev:a b:2026-12-05")).toBe(false);
    expect(isAlertKey(`rev:${"a".repeat(65)}:2026-12-05`)).toBe(false);
    expect(isAlertKey(42)).toBe(false);
  });
});

describe("preferences blob", () => {
  it("reads nothing from an empty or malformed blob", () => {
    expect(readDismissals(null)).toEqual([]);
    expect(readDismissals({})).toEqual([]);
    expect(readDismissals({ [DISMISSALS_PREF_KEY]: "rev:x:2026-01-01" })).toEqual([]);
    expect(readDismissals({ [DISMISSALS_PREF_KEY]: ["junk", 3, "rev:x:2026-01-01"] })).toEqual(["rev:x:2026-01-01"]);
  });

  it("adds a dismissal and keeps every other preference", () => {
    const prefs = { language: "es", termsVersion: "2026-10" };
    const out = withDismissal(prefs, "rev:p1:2026-12-05");
    expect(out).toMatchObject({ language: "es", termsVersion: "2026-10" });
    expect(readDismissals(out)).toEqual(["rev:p1:2026-12-05"]);
    expect(prefs).not.toHaveProperty(DISMISSALS_PREF_KEY); // input untouched
  });

  it("does not store the same key twice", () => {
    const once = withDismissal({}, "dl:d1:2026-12-07");
    expect(readDismissals(withDismissal(once, "dl:d1:2026-12-07"))).toEqual(["dl:d1:2026-12-07"]);
  });

  it("ignores a bad key", () => {
    expect(readDismissals(withDismissal({}, "nope"))).toEqual([]);
  });

  it("keeps only the newest MAX_DISMISSALS", () => {
    let prefs: unknown = {};
    for (let i = 0; i < MAX_DISMISSALS + 5; i++) prefs = withDismissal(prefs, `dl:d${i}:2026-12-07`);
    const list = readDismissals(prefs);
    expect(list).toHaveLength(MAX_DISMISSALS);
    expect(list[0]).toBe("dl:d5:2026-12-07");
    expect(list.at(-1)).toBe(`dl:d${MAX_DISMISSALS + 4}:2026-12-07`);
  });

  it("RESTORE clears the list only", () => {
    const out = withoutDismissals(withDismissal({ language: "nl" }, "rev:p1:2026-12-05"));
    expect(readDismissals(out)).toEqual([]);
    expect(out).toMatchObject({ language: "nl" });
  });
});

describe("partitionDismissed", () => {
  const rows = [
    { permitId: "p1", dueAt: "2026-12-05" },
    { permitId: "p2", dueAt: "2026-12-06" },
  ];

  it("hides what was dismissed for that date", () => {
    const { shown, hidden } = partitionDismissed(rows, revisionAlertKey, ["rev:p1:2026-12-05"]);
    expect(shown.map((r) => r.permitId)).toEqual(["p2"]);
    expect(hidden.map((r) => r.permitId)).toEqual(["p1"]);
  });

  it("brings an alert back when its date moves", () => {
    const moved = [{ permitId: "p1", dueAt: "2026-12-20" }];
    const { shown, hidden } = partitionDismissed(moved, revisionAlertKey, ["rev:p1:2026-12-05"]);
    expect(shown).toHaveLength(1);
    expect(hidden).toHaveLength(0);
  });
});
