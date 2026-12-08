import { describe, expect, it } from 'vitest';
import { checkWin } from './winConditions.js';

const roster = [
  { id: 'a', team: 'infected' as const, special: null },
  { id: 'b', team: 'survivor' as const, special: null },
  { id: 'c', team: 'survivor' as const, special: null },
];

describe('checkWin', () => {
  it("keeps playing when everyone is on Shisa's Army before the round limit", () => {
    const all = roster.map((p) => ({ ...p, team: 'infected' as const }));
    expect(checkWin(all, 2, 5)).toBeNull();
  });

  it("keeps playing when no one is on Shisa's Army before the round limit", () => {
    const none = roster.map((p) => ({ ...p, team: 'survivor' as const }));
    expect(checkWin(none, 2, 5)).toBeNull();
  });

  it('keeps playing before round five while both teams have players', () => {
    expect(checkWin(roster, 4, 5)).toBeNull();
  });

  it('gives the Survivors the win at round five if any Survivor remains', () => {
    expect(checkWin(roster, 5, 5)).toEqual({ winner: 'survivor', reason: 'round-limit' });
  });

  it("gives Shisa's Army the win at round five only when no Survivor remains", () => {
    const allArmy = roster.map((p) => ({ ...p, team: 'infected' as const }));
    expect(checkWin(allArmy, 5, 5)).toEqual({ winner: 'infected', reason: 'round-limit' });
  });

  it('ends the match at once when no active player remains', () => {
    expect(checkWin([], 2, 5)).toEqual({ winner: 'survivor', reason: 'shared-elimination' });
  });
});
