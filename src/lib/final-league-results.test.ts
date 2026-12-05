import { describe, expect, it } from "vitest";
import { finalPublicLeagueMatches } from "./final-league-results";
import { calculateStandings } from "./standings";
import type { Match } from "@/types/domain";

describe("final public league results", () => {
  it("publishes exactly 225 played fixtures, 45 per category and nine per club", () => {
    const fixtures = finalPublicLeagueMatches([]);
    expect(fixtures).toHaveLength(225);
    expect(fixtures.every((m) => m.status === "played" && m.homeScore !== null && m.awayScore !== null)).toBe(true);
    for (const category of ["pre-peque", "peque", "mini", "infantil", "intermedia"]) {
      const matches = fixtures.filter((m) => m.category === category);
      expect(matches).toHaveLength(45);
      expect(calculateStandings(matches).every((row) => row.played === 9)).toBe(true);
    }
  });

  it("does not let an edited but unplayed live record or a wrong-round duplicate hide a final score", () => {
    const fixture = finalPublicLeagueMatches([]).find((m) => m.id === "clausura-pre-peque-f3-p5")!;
    const stale: Match = { ...fixture, id: "live-old", status: "scheduled", homeScore: null, awayScore: null, updatedBy: "staff" };
    const duplicate: Match = { ...stale, id: "live-duplicate", round: 99 };
    const results = finalPublicLeagueMatches([stale, duplicate]);
    expect(results).toHaveLength(225);
    expect(results.find((m) => m.id === fixture.id)).toMatchObject({ status: "played", homeScore: 2, awayScore: 3 });
  });

  it("retains the final 13-0 correction despite a stale edited 15-0 live score", () => {
    const fixture = finalPublicLeagueMatches([]).find((m) => m.id === "clausura-intermedia-f7-p2")!;
    const results = finalPublicLeagueMatches([{ ...fixture, awayScore: 15, updatedBy: "staff" }]);
    expect(results.find((m) => m.id === fixture.id)).toMatchObject({ homeScore: 0, awayScore: 13 });
  });
});
