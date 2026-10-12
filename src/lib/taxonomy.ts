/** "نوع الحدث" values, in display order — shared by the testimonies list and the add-testimony form. */
export const EVENT_TYPES = ["bombing", "displacement", "siege", "loss", "daily-life"] as const;
export type EventTypeValue = (typeof EVENT_TYPES)[number];
