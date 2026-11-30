import { describe, expect, it } from 'vitest';
import { startRun } from '../../engine';
import type { RunState } from '../../engine';
import { CONTENT } from '../../data/content';
import { shouldWarnBeforeBoss } from './bossWarning';

/** A fresh run standing on the first node of `floor`, at `opsec`. */
function at(floor: number, opsec: number): RunState {
  const run = startRun('social-engineer', 3, CONTENT);
  const node = Object.values(run.map.nodes).find((n) => n.floor === floor);
  if (node === undefined) throw new Error(`No node on floor ${floor}`);
  return { ...run, currentNodeId: node.id, opsec };
}

describe('shouldWarnBeforeBoss', () => {
  const last = CONTENT.config.floors;

  it('warns on the floor before the boss when OpSec is under half', () => {
    expect(shouldWarnBeforeBoss(at(last, 30))).toBe(true);
  });

  it('stays quiet at half OpSec or more', () => {
    const run = at(last, 0);
    expect(shouldWarnBeforeBoss({ ...run, opsec: Math.ceil(run.maxOpsec / 2) })).toBe(false);
  });

  it('stays quiet earlier in the act', () => {
    expect(shouldWarnBeforeBoss(at(last - 1, 1))).toBe(false);
  });
});
