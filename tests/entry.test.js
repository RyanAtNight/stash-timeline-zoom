import { expect, test } from "vitest";
import { range } from "../src/range.js";

test("zooms out by powers of two and returns one step from a capped overview", () => {
  const full = range(101, 800, 160, 99, 0);
  expect(full).toEqual({ zoom: 5, start: 0, span: 101, slots: 5 });
  expect(range(101, 800, 160, full.zoom - 1, 1)).toMatchObject({ start: 21, span: 80 });
  expect(range(101, 800, 160, 1, 0.5)).toMatchObject({ start: 45.5, span: 10 });
});

test("an already fitting clip needs no zoom", () => {
  expect(range(3, 800, 160, 1, 0)).toMatchObject({ zoom: 0, start: 0, span: 3 });
});
