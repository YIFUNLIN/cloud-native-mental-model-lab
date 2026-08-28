'use client';

import type { InteractionId, Lesson } from '../../types/lesson';
import { interactionRegistry } from '../interactions/registry';

export function InteractiveBlock({ interaction, lesson, onComplete }: { interaction: InteractionId; lesson: Lesson; onComplete: () => void }) {
  const Component = interactionRegistry[interaction];
  return <div className="interactive-block-shell"><div className="interaction-runtime-bar"><span>INTERACTION ENGINE</span><strong>{interaction.replaceAll('-', ' ').toUpperCase()}</strong><small>Runs locally in your browser</small></div><Component lesson={lesson} onComplete={onComplete} /></div>;
}
