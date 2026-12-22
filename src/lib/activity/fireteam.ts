/** A dungeon fireteam (CLAUDE.md). Team grids and loading skeletons render at most this many slots. */
export const FIRETEAM_SIZE = 3

/** Lowman tags (Solo, Duo and their Flawless forms) only apply at or below this player count. */
export const LOWMAN_MAX_PLAYERS = 2

/** Runs with more players than a fireteam (disconnects, replacements) never earn lowman or team-board badges (D3). */
export const isWithinFireteam = (playerCount: number) => playerCount <= FIRETEAM_SIZE
