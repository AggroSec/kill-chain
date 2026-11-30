import { describe, expect, it } from 'vitest';
import { classUnlockTrack } from './unlockTrack';
import type { ProgressionDef } from './progression';

const card = (cardId: string) => ({ kind: 'card', cardId }) as const;

const PROGRESSION: ProgressionDef = {
  startingClasses: ['a'],
  runXp: { perFloor: 1, perBoss: 10, win: 20 },
  classLevels: {
    a: [
      { level: 1, xp: 40, unlocks: [card('a1'), card('a2')] },
      { level: 2, xp: 120, unlocks: [card('a3')] },
      { level: 3, xp: 250, unlocks: [card('a4')] },
    ],
  },
  bounties: [
    { id: 'win-a', name: 'Win A', description: '', condition: { kind: 'winAs', classId: 'a' }, xp: 20, unlocks: [card('a-bounty')] },
    { id: 'win-b', name: 'Win B', description: '', condition: { kind: 'winAs', classId: 'b' }, xp: 20, unlocks: [card('b-bounty')] },
    { id: 'no-cards', name: 'None', description: '', condition: { kind: 'winRun' }, xp: 20, unlocks: [{ kind: 'class', classId: 'b' }] },
  ],
};

const owner = (id: string) => (id.startsWith('b') ? 'b' : 'a');

describe('classUnlockTrack', () => {
  it('marks reached levels earned, the first unreached one next, and the rest later', () => {
    const track = classUnlockTrack('a', { classXp: { a: 60 }, bounties: [] }, PROGRESSION, owner);
    expect(track.level).toBe(1);
    expect(track.xp).toBe(60);
    expect(track.levels.map((l) => l.status)).toEqual(['earned', 'next', 'later']);
    expect(track.levels[0]?.cardIds).toEqual(['a1', 'a2']);
  });

  it('has no next level at max level', () => {
    const track = classUnlockTrack('a', { classXp: { a: 999 }, bounties: [] }, PROGRESSION, owner);
    expect(track.levels.every((l) => l.status === 'earned')).toBe(true);
  });

  it('lists only Bounties that unlock this class’s cards, with earned state', () => {
    const track = classUnlockTrack('a', { classXp: {}, bounties: ['win-a'] }, PROGRESSION, owner);
    expect(track.levels[0]?.status).toBe('next');
    expect(track.bounties).toEqual([{ bounty: PROGRESSION.bounties[0], earned: true, cardIds: ['a-bounty'] }]);
  });
});
