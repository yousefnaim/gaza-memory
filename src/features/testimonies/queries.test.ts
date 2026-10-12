import { describe, expect, it } from "vitest";

import { catalogParams } from "./catalog-url";
import { catalogSearchParamsSchema, testimoniesQuerySchema, testimoniesSearchParamsSchema } from "./schemas";

describe("testimonies query schemas", () => {
  it("rejects unknown API values but drops them from the page URL", () => {
    expect(testimoniesQuerySchema.safeParse({ city: "deir-al-balah" }).success).toBe(false);
    expect(testimoniesQuerySchema.safeParse({ pageSize: "50" }).success).toBe(false);
    expect(testimoniesSearchParamsSchema.parse({ city: "nowhere", type: "video", page: "-3", sort: "x" })).toEqual({
      city: undefined,
      type: "video",
      event: undefined,
      sort: "newest",
      page: 1,
      pageSize: 10,
    });
  });

  it("parses the testimonies page URL leniently", () => {
    const query = catalogSearchParamsSchema.parse({
      q: "  البحر ",
      city: "gaza,nowhere,rafah,gaza",
      type: "video",
      date: "1999",
      sort: "x",
      page: "0",
    });
    expect(query).toEqual({
      q: "البحر",
      city: ["gaza", "rafah"],
      type: ["video"],
      date: "all",
      verification: undefined,
      sort: "newest",
      page: 1,
    });
    expect(catalogSearchParamsSchema.parse({}).city).toEqual([]);
  });

  it("round-trips filters through the URL without defaults", () => {
    const query = catalogSearchParamsSchema.parse({ city: "gaza,rafah", date: "2023", sort: "oldest" });
    expect(catalogParams(query)).toEqual({ city: "gaza,rafah", date: "2023", sort: "oldest" });
    expect(catalogParams(catalogSearchParamsSchema.parse({}))).toEqual({});
  });
});
