/**
 * Swarm enemies (#29): weak alone, dangerous in threes. Low Integrity,
 * hard hits, so a trio punishes slow, single-target decks and rewards
 * hitting ALL enemies, while a lone one is a pushover.
 * One per act (Act 3: one per Final Target). Numbers are tuned by the simulator.
 */
import type { EnemyDef } from '../engine';

export const SWARM_ENEMIES: readonly EnemyDef[] = [
  // --- Act 1: Perimeter ---
  {
    id: 'ids-sensor',
    name: 'IDS Sensor',
    tier: 'normal',
    maxIntegrity: 16,
    description: 'Cheap and everywhere. Weak alone; in a pack its signature hits add up fast.',
    moves: [
      { id: 'signature-match', name: 'Signature Match', effects: [{ kind: 'attack', damage: 8 }], weight: 3, maxInARow: 2 },
      {
        id: 'flag-traffic',
        name: 'Flag Traffic',
        effects: [
          { kind: 'attack', damage: 3 },
          { kind: 'raiseAlert', amount: 1 },
        ],
        weight: 1,
      },
    ],
  },

  // --- Act 2: Internal ---
  {
    id: 'edr-agent',
    name: 'EDR Agent',
    tier: 'normal',
    maxIntegrity: 22,
    description: 'One agent per host. Each one is easy to kill; three of them at once are not.',
    moves: [
      { id: 'quarantine', name: 'Quarantine', effects: [{ kind: 'attack', damage: 11 }], weight: 3, maxInARow: 2 },
      {
        id: 'report-home',
        name: 'Report Home',
        effects: [
          { kind: 'attack', damage: 5 },
          { kind: 'debuffPlayer', status: 'exposed', stacks: 1 },
        ],
        weight: 1,
        maxInARow: 1,
      },
    ],
  },

  // --- Act 3: OT Facility ---
  {
    id: 'plc',
    name: 'PLC',
    tier: 'normal',
    maxIntegrity: 26,
    description: 'Field controllers. Each one is simple, but they act in lockstep.',
    moves: [
      { id: 'actuate', name: 'Actuate', effects: [{ kind: 'attack', damage: 13 }], weight: 3, maxInARow: 2 },
      {
        id: 'interlock',
        name: 'Interlock',
        effects: [
          { kind: 'attack', damage: 7 },
          { kind: 'block', amount: 6 },
        ],
        weight: 1,
      },
    ],
  },

  // --- Act 3: Cloud Tenant ---
  {
    id: 'serverless-function',
    name: 'Serverless Function',
    tier: 'normal',
    maxIntegrity: 24,
    description: 'Spins up, hits, spins down. Kill them before they all fire at once.',
    moves: [
      { id: 'invoke', name: 'Invoke', effects: [{ kind: 'attack', damage: 7, hits: 2 }], weight: 3, maxInARow: 2 },
      {
        id: 'cold-start',
        name: 'Cold Start',
        effects: [
          { kind: 'attack', damage: 5 },
          { kind: 'debuffPlayer', status: 'throttled', stacks: 1 },
        ],
        weight: 1,
        maxInARow: 1,
      },
    ],
  },
];
