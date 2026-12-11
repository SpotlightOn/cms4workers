import { describe, expect, it } from "vitest";
import { readFilter, readRange, readSort } from "../src/web/api/ra";

describe("readRange", () => {
  it("falls back to the default page", () => {
    expect(readRange(undefined)).toEqual({ offset: 0, limit: 25 });
    expect(readRange("not json")).toEqual({ offset: 0, limit: 25 });
  });

  it("reads the range of the request", () => {
    expect(readRange("[5,6]")).toEqual({ offset: 5, limit: 2 });
  });

  it("clamps the page size", () => {
    expect(readRange("[0,999999]")).toEqual({ offset: 0, limit: 100 });
    expect(readRange("[-5,-1]")).toEqual({ offset: 0, limit: 1 });
  });
});

describe("readSort", () => {
  it("drops a field outside the allowlist", () => {
    expect(readSort('["password","DESC"]', ["title", "slug"], "title")).toEqual({ field: "title", order: "DESC" });
  });
});

describe("readFilter", () => {
  it("returns an object only", () => {
    expect(readFilter(undefined)).toEqual({});
    expect(readFilter("[1,2]")).toEqual({});
    expect(readFilter('{"q":"x"}')).toEqual({ q: "x" });
  });
});
