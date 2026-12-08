// Win checks from design/04-game-rules.md section 9. Run after every round is resolved.

import type { Team } from '@shisa-revenge/shared';
import type { TeamMember } from './teamChanges.js';

export type WinResult = {
  winner: Team;
  reason: 'round-limit' | 'shared-elimination';
};

// The caller passes only active players (design section 4.7).
// The match never ends early on team counts. It runs to the round limit.
// If no active player is left to play, the Survivors win (design section 9).
export function checkWin(
  players: readonly TeamMember[],
  round: number,
  roundCount: number,
): WinResult | null {
  if (players.length === 0) {
    return { winner: 'survivor', reason: 'shared-elimination' };
  }
  if (round < roundCount) {
    return null;
  }
  if (players.some((player) => player.team === 'survivor')) {
    return { winner: 'survivor', reason: 'round-limit' };
  }
  return { winner: 'infected', reason: 'round-limit' };
}
