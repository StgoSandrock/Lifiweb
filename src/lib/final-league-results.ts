import fallbackFixtures from "@/data/league-fixtures.json";
import { normalizeClubName } from "@/lib/text";
import type { Match } from "@/types/domain";

// Clausura 2026 is closed: the verified 225-match archive is authoritative
// for the public league page. Staff and Firestore retain their original records.
const finalLeagueFixtures = (fallbackFixtures as Match[]).filter(
  (match) => match.competition === "league" && match.tournament === "clausura",
);

function pairKey(match: Match) {
  return [match.category, ...[normalizeClubName(match.home), normalizeClubName(match.away)].sort()].join("|");
}

export function finalPublicLeagueMatches(liveMatches: readonly Match[]): Match[] {
  const byPair = new Map<string, Match[]>();
  for (const match of liveMatches) {
    if (match.competition !== "league" || match.tournament !== "clausura") continue;
    const key = pairKey(match);
    byPair.set(key, [...(byPair.get(key) ?? []), match]);
  }
  return finalLeagueFixtures.map((official) => {
    const candidates = byPair.get(pairKey(official)) ?? [];
    const live = candidates.find((match) => match.id === official.id)
      ?? candidates.find((match) => match.round === official.round)
      ?? candidates[0];
    if (!live) return official;
    const reversed = normalizeClubName(live.home) !== normalizeClubName(official.home);
    const sameScore = live.status === "played"
      && (reversed ? live.awayScore : live.homeScore) === official.homeScore
      && (reversed ? live.homeScore : live.awayScore) === official.awayScore;
    return {
      ...official,
      date: official.date ?? live.date,
      time: official.time ?? live.time,
      venue: official.venue ?? live.venue,
      events: sameScore ? live.events : live.events?.filter((event) => event.type !== "goal"),
      goalEvents: sameScore ? live.goalEvents?.map((event) => reversed
        ? { ...event, team: event.team === "home" ? "away" as const : "home" as const }
        : event) : undefined,
      usesGoalEvents: sameScore && live.usesGoalEvents,
    };
  });
}
