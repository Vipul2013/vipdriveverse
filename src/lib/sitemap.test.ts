import { describe, expect, it } from "bun:test";
import { uniqueVehicleSitemapIdentities, vehicleSitemapParam } from "./sitemap";

describe("vehicle sitemap identities", () => {
  it("creates the requested BMW X5 URL from its stable identity", () => {
    expect(vehicleSitemapParam("bmw-x5", "BMW X5")).toBe("BMWX5");
  });

  it("deduplicates multiple engine-option records for the same vehicle", () => {
    expect(
      uniqueVehicleSitemapIdentities([
        { carId: "bmw-x5", carName: "BMW X5" },
        { carId: "bmw-x5", carName: "BMW X5" },
      ]),
    ).toEqual([{ carId: "bmw-x5", carName: "BMW X5", param: "BMWX5" }]);
  });

  it("excludes mismatched IDs and ambiguous URL slugs", () => {
    expect(
      uniqueVehicleSitemapIdentities([
        { carId: "bmw-x6", carName: "BMW X5" },
        { carId: "a-bc", carName: "A BC" },
        { carId: "ab-c", carName: "AB C" },
      ]),
    ).toEqual([]);
  });
});