import type {
  HintContext,
  HintLadder,
  HintSession,
  HintStepDefinition,
} from '@learnverse/types';
import { createHintId, nowIso } from './ids.js';
import { buildHintSteps, ladderTitle } from './ladders.js';

export function buildHintLadder(context: HintContext, ladderId?: string): HintLadder {
  const steps = buildHintSteps(context);
  return {
    id: ladderId ?? createHintId('ladder'),
    domain: context.domain,
    title: ladderTitle(context),
    context,
    steps,
    totalLevels: steps.length,
  };
}

export function createHintSessionState(
  ladder: HintLadder,
  options?: { sessionId?: string; revealedLevel?: number },
): HintSession {
  const revealedLevel = Math.max(
    0,
    Math.min(options?.revealedLevel ?? 0, ladder.totalLevels),
  );
  const stamp = nowIso();
  const revealedAt =
    revealedLevel > 0 ? Array.from({ length: revealedLevel }, () => stamp) : [];

  return {
    id: options?.sessionId ?? createHintId('hint'),
    ladderId: ladder.id,
    domain: ladder.domain,
    status: revealedLevel >= ladder.totalLevels ? 'completed' : 'active',
    revealedLevel,
    totalLevels: ladder.totalLevels,
    revealedAt,
    createdAt: stamp,
    updatedAt: stamp,
  };
}

export function getVisibleSteps(
  ladder: HintLadder,
  revealedLevel: number,
): HintStepDefinition[] {
  const level = Math.max(0, Math.min(revealedLevel, ladder.totalLevels));
  return ladder.steps.filter((step) => step.level <= level);
}

export function getNextStep(
  ladder: HintLadder,
  revealedLevel: number,
): HintStepDefinition | null {
  if (revealedLevel >= ladder.totalLevels) return null;
  return ladder.steps.find((step) => step.level === revealedLevel + 1) ?? null;
}

export function canRevealMore(session: HintSession): boolean {
  return session.status !== 'reset' && session.revealedLevel < session.totalLevels;
}

/**
 * Reveals exactly one additional hint level.
 * Idempotent at the top: if already complete, returns alreadyComplete.
 */
export function revealNextHintLevel(
  session: HintSession,
  ladder: HintLadder,
): {
  session: HintSession;
  revealedStep: HintStepDefinition | null;
  visibleSteps: HintStepDefinition[];
  canRevealMore: boolean;
  alreadyComplete: boolean;
} {
  if (session.ladderId !== ladder.id) {
    throw new Error('Hint session does not match ladder');
  }

  if (session.revealedLevel >= ladder.totalLevels) {
    return {
      session: {
        ...session,
        status: 'completed',
        updatedAt: nowIso(),
      },
      revealedStep: null,
      visibleSteps: getVisibleSteps(ladder, session.revealedLevel),
      canRevealMore: false,
      alreadyComplete: true,
    };
  }

  const nextLevel = session.revealedLevel + 1;
  const revealedStep = getNextStep(ladder, session.revealedLevel);
  const stamp = nowIso();
  const nextSession: HintSession = {
    ...session,
    revealedLevel: nextLevel,
    revealedAt: [...session.revealedAt, stamp],
    status: nextLevel >= ladder.totalLevels ? 'completed' : 'active',
    updatedAt: stamp,
  };

  return {
    session: nextSession,
    revealedStep,
    visibleSteps: getVisibleSteps(ladder, nextLevel),
    canRevealMore: nextLevel < ladder.totalLevels,
    alreadyComplete: false,
  };
}

export function resetHintSession(session: HintSession): HintSession {
  const stamp = nowIso();
  return {
    ...session,
    status: 'reset',
    revealedLevel: 0,
    revealedAt: [],
    updatedAt: stamp,
  };
}

export function reopenHintSession(session: HintSession): HintSession {
  return {
    ...session,
    status: 'active',
    revealedLevel: 0,
    revealedAt: [],
    updatedAt: nowIso(),
  };
}
