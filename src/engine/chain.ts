/**
 * Kill-chain combos.
 *
 * Every card has an ATT&CK tactic. Within one turn, playing a card whose
 * tactic comes LATER in the kill chain than the previous card's adds a Chain
 * stack. Same tactic or an earlier one breaks the Chain back to 0, and that
 * card starts a new sequence. Chain resets at the start of every turn.
 *
 * Example: Recon -> Initial Access -> Credential Access = Chain 2.
 * Reaching Chain 2, 4, 6... also gives +1 Cycle (see CHAIN_CYCLE_EVERY).
 *          Then another Initial Access => Chain 0.
 */
import { TACTICS_IN_ORDER } from './contentTypes';
import { CHAIN_CYCLE_EVERY } from './rules';
import type { Tactic } from './contentTypes';
import type { ChainState } from './types';

/**
 * The Chain at the start of a turn. `startIndex` is a tactic the turn counts
 * as already played (the Insider's Trusted Access starts at Initial Access),
 * or null for the normal empty Chain.
 */
export function emptyChain(startIndex: number | null = null): ChainState {
  return { count: 0, lastTacticIndex: startIndex, peak: 0 };
}

/** Position of a tactic in the kill chain (reconnaissance = 0 ... impact = 13). */
export function tacticIndex(tactic: Tactic): number {
  return TACTICS_IN_ORDER.indexOf(tactic);
}

/** Would playing this tactic next extend the Chain? (The first card of a turn never does.) */
export function extendsChain(chain: ChainState, tactic: Tactic): boolean {
  return chain.lastTacticIndex !== null && tacticIndex(tactic) > chain.lastTacticIndex;
}

/** The Chain after playing a card with this tactic. */
export function advanceChain(chain: ChainState, tactic: Tactic): ChainState {
  const count = extendsChain(chain, tactic) ? chain.count + 1 : 0;
  return { count, lastTacticIndex: tacticIndex(tactic), peak: Math.max(chain.peak ?? 0, count) };
}

/**
 * Cycles gained by going from `before` to `after` (#29): 1 when the Chain
 * reaches a new, higher multiple of CHAIN_CYCLE_EVERY this turn.
 */
export function chainCyclesGained(before: ChainState, after: ChainState): number {
  const isNewPeak = after.count > (before.peak ?? 0);
  return isNewPeak && after.count % CHAIN_CYCLE_EVERY === 0 ? 1 : 0;
}

/** The next Chain count that will pay a Cycle this turn. */
export function nextChainCycleAt(chain: ChainState): number {
  const floor = Math.max(chain.count, chain.peak ?? 0);
  return (Math.floor(floor / CHAIN_CYCLE_EVERY) + 1) * CHAIN_CYCLE_EVERY;
}
