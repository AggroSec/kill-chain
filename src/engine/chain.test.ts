import { describe, expect, it } from 'vitest';
import { play, endTurn, stateWithHand } from './__fixtures__/testContent';
import { advanceChain, chainCyclesGained, emptyChain, extendsChain, nextChainCycleAt } from './chain';

describe('advanceChain', () => {
  it('the first card of a turn starts a chain at 0', () => {
    expect(advanceChain(emptyChain(), 'execution')).toEqual({ count: 0, lastTacticIndex: 3, peak: 0 });
    expect(extendsChain(emptyChain(), 'impact')).toBe(false);
  });

  it('each later tactic adds a stack', () => {
    let chain = advanceChain(emptyChain(), 'reconnaissance');
    chain = advanceChain(chain, 'initial-access');
    chain = advanceChain(chain, 'impact');
    expect(chain.count).toBe(2);
  });

  it('skipping tactics still counts as in order', () => {
    const chain = advanceChain(advanceChain(emptyChain(), 'reconnaissance'), 'exfiltration');
    expect(chain.count).toBe(1);
  });

  it('the same tactic twice breaks the chain', () => {
    let chain = advanceChain(emptyChain(), 'reconnaissance');
    chain = advanceChain(chain, 'execution');
    chain = advanceChain(chain, 'execution');
    expect(chain).toEqual({ count: 0, lastTacticIndex: 3, peak: 1 });
  });

  it('an earlier tactic breaks the chain and starts a new one from there', () => {
    let chain = advanceChain(emptyChain(), 'execution');
    chain = advanceChain(chain, 'impact');
    chain = advanceChain(chain, 'initial-access');
    expect(chain.count).toBe(0);
    chain = advanceChain(chain, 'execution');
    expect(chain.count).toBe(1);
  });
});

describe('Chain in combat', () => {
  it('boosts damage, including on the card that extends it', () => {
    // wall: 30 Integrity, no block at the start.
    let state = stateWithHand(['recon', 'poke', 'finisher'], { enemies: ['wall'] });
    state = play(state, 'recon'); // Chain 0
    state = play(state, 'poke'); // Chain 1: 1 + 1x2 = 3
    expect(state.chain.count).toBe(1);
    expect(state.enemies[0]?.integrity).toBe(27);
    state = play(state, 'finisher'); // Chain 2: 2 + 2x(2 + 3) = 12
    expect(state.chain.count).toBe(2);
    expect(state.enemies[0]?.integrity).toBe(15);
  });

  it('boosts block by 2 per stack, including on the card that extends it', () => {
    let state = stateWithHand(['recon', 'poke', 'free'], { enemies: ['wall'] });
    state = play(state, 'free'); // Chain 0: 1 block
    expect(state.player.block).toBe(1);
    state = stateWithHand(['recon', 'poke', 'free'], { enemies: ['wall'] });
    state = play(play(play(state, 'recon'), 'poke'), 'free'); // Chain 2: 1 + 2x2 = 5
    expect(state.chain.count).toBe(2);
    expect(state.player.block).toBe(5);
  });

  it('resets at the start of the next turn', () => {
    let state = stateWithHand(['recon', 'poke'], { enemies: ['wall'] });
    state = play(play(state, 'recon'), 'poke');
    expect(state.chain.count).toBe(1);
    state = endTurn(state);
    expect(state.chain).toEqual({ count: 0, lastTacticIndex: null, peak: 0 });
  });
});

describe('Chain Cycles (#29)', () => {
  it('pays 1 Cycle at Chain 2 and Chain 4, not at 1 or 3', () => {
    const tactics = ['reconnaissance', 'initial-access', 'execution', 'persistence', 'privilege-escalation'] as const;
    let chain = emptyChain();
    const gains: number[] = [];
    for (const tactic of tactics) {
      const next = advanceChain(chain, tactic);
      gains.push(chainCyclesGained(chain, next));
      chain = next;
    }
    // Chain counts 0, 1, 2, 3, 4.
    expect(gains).toEqual([0, 0, 1, 0, 1]);
  });

  it('a rebuilt Chain only pays again once it passes the turn\'s highest Chain', () => {
    let chain = emptyChain();
    for (const tactic of ['reconnaissance', 'initial-access', 'execution'] as const) chain = advanceChain(chain, tactic); // Chain 2
    let gains = 0;
    for (const tactic of ['reconnaissance', 'initial-access', 'execution'] as const) {
      const next = advanceChain(chain, tactic); // break, then back to Chain 2
      gains += chainCyclesGained(chain, next);
      chain = next;
    }
    expect(chain.count).toBe(2);
    expect(gains).toBe(0);
    expect(nextChainCycleAt(chain)).toBe(4);
  });

  it('gives the Cycle in combat, so it can be spent the same turn', () => {
    // 3 Cycles: recon (0), poke (0), finisher (0) reaches Chain 2 -> 4 Cycles.
    let state = stateWithHand(['recon', 'poke', 'finisher'], { enemies: ['wall'] });
    state = play(play(state, 'recon'), 'poke');
    expect(state.player.cycles).toBe(3);
    state = play(state, 'finisher');
    expect(state.player.cycles).toBe(4);
  });
});
