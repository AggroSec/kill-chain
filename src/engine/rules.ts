/**
 * Core rule numbers for combat. One place to tune them.
 */

/** Cards drawn at the start of every player turn. */
export const CARDS_DRAWN_PER_TURN = 5;

/** Maximum cards in hand. Cards drawn past this go straight to the discard pile. */
export const MAX_HAND_SIZE = 10;

/** Cycles (energy) the Operator gets each turn unless something changes it. */
export const DEFAULT_MAX_CYCLES = 3;

/** Combat ends with outcome "turnCap" after this many turns, so every fight terminates. */
export const TURN_CAP = 50;

/** Extra damage per hit for each Chain stack (see chain.ts). */
export const CHAIN_DAMAGE_PER_STACK = 2;

/** Extra block per block effect for each Chain stack (AggroSec, after M3), so chains can end on defense. */
export const CHAIN_BLOCK_PER_STACK = 2;

/**
 * Chain pays Cycles (AggroSec, #29): +1 Cycle each time the Chain reaches a
 * new multiple of this many stacks in a turn (2, 4, 6...). Rebuilding a
 * broken Chain only pays again once it passes the turn's highest Chain.
 */
export const CHAIN_CYCLE_EVERY = 2;

/** Exposed enemies take this much more damage from attacks (0.5 = +50%). */
export const EXPOSED_DAMAGE_MULTIPLIER = 1.5;

/** Throttled enemies deal this fraction of their attack damage. */
export const THROTTLED_DAMAGE_MULTIPLIER = 0.75;
