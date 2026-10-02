import { describe, expect, it } from "vitest";

import { placeSlugSchema, STORIES_DEFAULT_LIMIT, storiesQuerySchema } from "./schemas";

describe("home schemas", () => {
  it("defaults the stories query to every category and the home page limit", () => {
    expect(storiesQuerySchema.parse({})).toEqual({ category: "all", limit: STORIES_DEFAULT_LIMIT });
  });

  it("accepts known categories and coerces the limit from the query string", () => {
    expect(storiesQuerySchema.parse({ category: "urgent", limit: "3" })).toEqual({ category: "urgent", limit: 3 });
  });

  it("rejects unknown categories and out-of-range limits", () => {
    expect(storiesQuerySchema.safeParse({ category: "sports" }).success).toBe(false);
    expect(storiesQuerySchema.safeParse({ limit: "0" }).success).toBe(false);
    expect(storiesQuerySchema.safeParse({ limit: "21" }).success).toBe(false);
    expect(storiesQuerySchema.safeParse({ limit: "2.5" }).success).toBe(false);
  });

  it("keeps Deir al-Balah and Jabalia as story places", () => {
    expect(placeSlugSchema.safeParse("deir-al-balah").success).toBe(true);
    expect(placeSlugSchema.safeParse("jabalia").success).toBe(true);
    expect(placeSlugSchema.safeParse("middle").success).toBe(false);
  });
});
