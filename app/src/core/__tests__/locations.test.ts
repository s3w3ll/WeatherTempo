import { LOCATIONS, getLocation } from "../locations";
import { TIDE_PORTS } from "../tidePorts";

describe("locations", () => {
  it("ids are unique", () => {
    expect(new Set(LOCATIONS.map((l) => l.id)).size).toBe(LOCATIONS.length);
  });
  it("every tidePort exists, and tideLabel is set exactly when tidePort is", () => {
    for (const l of LOCATIONS) {
      if (l.tidePort) expect(TIDE_PORTS[l.tidePort]).toBeDefined();
      expect(l.tidePort === null).toBe(l.tideLabel === null);
    }
  });
  it("Christchurch uses the New Brighton fit and model data only", () => {
    const c = getLocation("christchurch");
    expect(c.tidePort).toBe("new-brighton");
    expect(c.pwsStation).toBeNull();
  });
  it("Burwood sits under Christchurch and uses the home station", () => {
    const b = getLocation("burwood");
    expect(b.parent).toBe("christchurch");
    expect(b.pwsStation).toBe("ICHRIS810");
    expect(b.tidePort).toBe("new-brighton");
    // listed straight after its parent so the picker can indent it
    const i = LOCATIONS.findIndex((l) => l.id === "burwood");
    expect(LOCATIONS[i - 1].id).toBe("christchurch");
  });
  it("every parent exists", () => {
    for (const l of LOCATIONS) if (l.parent) expect(LOCATIONS.some((p) => p.id === l.parent)).toBe(true);
  });
  it("falls back to Christchurch for unknown ids", () => {
    expect(getLocation("nowhere").id).toBe("christchurch");
    expect(getLocation(null).id).toBe("christchurch");
  });
});
