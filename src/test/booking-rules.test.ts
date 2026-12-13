import { describe, expect, it } from "vitest";
import { dateKey, quoteStay, rangeHasBooked } from "../components/site/booking-rules";

describe("Reference rental calendar", () => {
  it("charges 20,000 hryvnias per night for the whole house", () => {
    expect(quoteStay(new Date(2027, 0, 4), new Date(2027, 0, 6), 20000)).toEqual({ nights: 2, total: 40000 });
  });
  it("does not allow a stay crossing a booked night", () => {
    const booked = new Set([dateKey(new Date(2027, 0, 5))]);
    expect(rangeHasBooked(new Date(2027, 0, 4), new Date(2027, 0, 6), booked)).toBe(true);
    expect(rangeHasBooked(new Date(2027, 0, 6), new Date(2027, 0, 8), booked)).toBe(false);
  });
  it("does not charge for the departure date", () => {
    const booked = new Set([dateKey(new Date(2027, 0, 6))]);
    expect(rangeHasBooked(new Date(2027, 0, 4), new Date(2027, 0, 6), booked)).toBe(false);
  });
});
