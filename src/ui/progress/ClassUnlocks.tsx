/**
 * Main-menu section: what each class has unlocked, at which level, and a
 * preview of the next level's cards. Tabs switch class; the tab follows the
 * class picked above until the player taps a different one.
 *
 * - Reached levels and the next level show full card faces.
 * - Levels after the next one show card names only.
 * - Cards from Bounties show the Bounty's goal until it's earned.
 */
import { useState } from 'react';
import { classUnlockTrack } from '../../engine';
import type { CardDef, LevelStep, Profile, ProgressionDef, RunContent } from '../../engine';
import { CLASS_LIST } from '../../data/classes';
import { TERMS } from '../../data/terms';
import { CardFace } from '../CardFace';

interface ClassUnlocksProps {
  /** The class picked in the class picker; the starting tab. */
  classId: string;
  profile: Profile;
  progression: ProgressionDef;
  content: RunContent;
}

function CardRow({ cardIds, content, dimmed }: { cardIds: readonly string[]; content: RunContent; dimmed: boolean }) {
  const defs = cardIds.map((id) => content.cards[id]).filter((def): def is CardDef => def !== undefined);
  return (
    <div className={dimmed ? 'card-grid unlock-cards preview' : 'card-grid unlock-cards'}>
      {defs.map((def) => (
        <div key={def.id} className="unlock-card">
          <CardFace def={def} content={content} />
        </div>
      ))}
    </div>
  );
}

function levelHeading(step: LevelStep, xp: number): string {
  const name = `${TERMS.level} ${step.level}`;
  switch (step.status) {
    case 'earned':
      return `✓ ${name} · ${TERMS.unlocked}`;
    case 'next':
      return `${TERMS.nextLevel}: ${name} · ${xp} / ${step.xp} ${TERMS.xp}`;
    case 'later':
      return `🔒 ${name} · ${step.xp} ${TERMS.xp}`;
  }
}

export function ClassUnlocks({ classId, profile, progression, content }: ClassUnlocksProps) {
  // null = follow the class picker.
  const [viewed, setViewed] = useState<string | null>(null);
  const shownId = viewed ?? classId;
  const track = classUnlockTrack(shownId, profile, progression, (id) => content.cards[id]?.owner);
  const cardName = (id: string) => content.cards[id]?.name ?? id;

  return (
    <section className="panel class-unlocks">
      <h2>{TERMS.classUnlocks}</h2>
      <div className="unlock-tabs" role="tablist">
        {CLASS_LIST.map((cls) => (
          <button
            key={cls.id}
            type="button"
            role="tab"
            aria-selected={cls.id === shownId}
            className={cls.id === shownId ? 'secondary small-button active' : 'secondary small-button'}
            onClick={() => setViewed(cls.id)}
          >
            {cls.name}
          </button>
        ))}
      </div>
      <p className="muted">
        {TERMS.level} {track.level} · {track.xp} {TERMS.xp}. {TERMS.levelsHelp}
      </p>

      {track.levels.map((step) => (
        <div key={step.level} className={`unlock-level ${step.status}`}>
          <h3>{levelHeading(step, track.xp)}</h3>
          {step.status === 'later' ? (
            <p className="muted">{step.cardIds.map(cardName).join(', ')}</p>
          ) : (
            <CardRow cardIds={step.cardIds} content={content} dimmed={step.status === 'next'} />
          )}
        </div>
      ))}

      {track.bounties.length > 0 && (
        <div className="unlock-level">
          <h3>{TERMS.fromBounties}</h3>
          {track.bounties.map(({ bounty, earned, cardIds }) => (
            <div key={bounty.id} className={earned ? 'unlock-bounty earned' : 'unlock-bounty'}>
              <p className="muted">
                {earned ? '✓' : '○'} {TERMS.bounty} “{bounty.name}”{earned ? '' : `: ${bounty.description}`}
              </p>
              <CardRow cardIds={cardIds} content={content} dimmed={!earned} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
