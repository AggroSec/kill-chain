/**
 * The "boss next" reminder at a Safehouse (#29): shown when the next node is
 * the boss and OpSec is under half, so Lay Low is easy to spot. A hint only;
 * the player can still pick anything.
 */
import type { RunState } from '../../engine';

export function shouldWarnBeforeBoss(run: RunState): boolean {
  const node = run.currentNodeId === null ? undefined : run.map.nodes[run.currentNodeId];
  const bossIsNext = node?.next.includes('boss') ?? false;
  return bossIsNext && run.opsec < run.maxOpsec / 2;
}
