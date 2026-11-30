/**
 * One class's unlock track, for the main menu's "Class unlocks" section:
 * each level's cards (earned, next, or later), plus the class's cards that
 * come from Bounties. Pure data in, plain data out; the UI only renders it.
 */
import { classLevel } from './progression';
import type { BountyDef, Profile, ProgressionDef, Unlock } from './progression';

/** earned: reached. next: the level being worked toward. later: further out. */
export type LevelStatus = 'earned' | 'next' | 'later';

export interface LevelStep {
  level: number;
  /** Total class XP needed for this level. */
  xp: number;
  status: LevelStatus;
  cardIds: string[];
}

export interface BountyStep {
  bounty: BountyDef;
  earned: boolean;
  cardIds: string[];
}

export interface UnlockTrack {
  classId: string;
  xp: number;
  level: number;
  levels: LevelStep[];
  /** Bounties that unlock a card belonging to this class. */
  bounties: BountyStep[];
}

function cardIdsOf(unlocks: readonly Unlock[]): string[] {
  return unlocks.flatMap((u) => (u.kind === 'card' ? [u.cardId] : []));
}

/**
 * Builds the track for `classId`. `cardOwner` says which class a card
 * belongs to, so Bounty cards land under the right class.
 */
export function classUnlockTrack(
  classId: string,
  profile: Profile,
  progression: ProgressionDef,
  cardOwner: (cardId: string) => string | undefined,
): UnlockTrack {
  const xp = profile.classXp[classId] ?? 0;
  const levelDefs = progression.classLevels[classId] ?? [];
  let nextFound = false;
  const levels = levelDefs.map((def): LevelStep => {
    let status: LevelStatus = 'earned';
    if (xp < def.xp) {
      status = nextFound ? 'later' : 'next';
      nextFound = true;
    }
    return { level: def.level, xp: def.xp, status, cardIds: cardIdsOf(def.unlocks) };
  });

  const bounties = progression.bounties.flatMap((bounty): BountyStep[] => {
    const cardIds = cardIdsOf(bounty.unlocks).filter((id) => cardOwner(id) === classId);
    if (cardIds.length === 0) return [];
    return [{ bounty, earned: profile.bounties.includes(bounty.id), cardIds }];
  });

  return { classId, xp, level: classLevel(xp, levelDefs), levels, bounties };
}
