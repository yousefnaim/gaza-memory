import { describe, expect, it } from "vitest";

import { getTestimonies } from "./queries";
import { testimoniesQuerySchema, testimoniesSearchParamsSchema } from "./schemas";

const query = (input: Record<string, unknown> = {}) => testimoniesQuerySchema.parse(input);

describe("testimonies query", () => {
  it("returns two rows of five by default, newest first", async () => {
    const { items, page, pageCount, total } = await getTestimonies(query());
    expect(items).toHaveLength(10);
    expect(page).toBe(1);
    expect(pageCount).toBe(Math.ceil(total / 10));
    const dates = items.map((t) => Date.parse(t.occurredAt));
    expect(dates).toEqual(dates.toSorted((a, b) => b - a));
  });

  it("filters by governorate, type and event together", async () => {
    const { items } = await getTestimonies(query({ city: "gaza", type: "video", pageSize: 24 }));
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((t) => t.governorate === "gaza" && t.type === "video")).toBe(true);

    const { items: bombing } = await getTestimonies(query({ event: "bombing", pageSize: 24 }));
    expect(bombing.every((t) => t.event === "bombing")).toBe(true);
  });

  it("sorts by views and clamps pages past the end", async () => {
    const { items } = await getTestimonies(query({ sort: "most-viewed" }));
    const views = items.map((t) => t.views);
    expect(views).toEqual(views.toSorted((a, b) => b - a));

    const last = await getTestimonies(query({ page: 999 }));
    expect(last.page).toBe(last.pageCount);
  });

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
});
