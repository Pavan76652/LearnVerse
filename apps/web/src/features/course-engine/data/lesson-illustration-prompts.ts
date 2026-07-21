/**
 * Reusable AI image prompt library for LearnVerse lesson artwork.
 *
 * Every prompt composes the shared STYLE block so that any generated asset —
 * hero scenes, concept scenes, characters, infographics, or icons — lands in
 * the same visual family as the platform's inline SVG illustrations.
 *
 * Usage:
 *   buildHeroPrompt('Python Variables')
 *   buildConceptPrompt('coffee', 'variables as labelled coffee cups')
 *   CHARACTER_PROMPTS.py
 *   buildIconPrompt('graduation cap')
 */

/** One consistent illustration style for the whole platform. */
export const ILLUSTRATION_STYLE = [
  'modern flat vector illustration',
  'soft rounded geometry, generous corner radii',
  'gradient palette: sky blue #38bdf8 → indigo #6366f1, emerald #34d399, warm amber #fbbf24, soft violet #a78bfa',
  'low-opacity glow accents and small four-point sparkles',
  'clean negative space, no text, no watermarks',
  'works on both light and dark backgrounds, transparent background',
  'friendly, optimistic, premium ed-tech aesthetic (Apple-quality polish)',
].join(', ');

export function buildHeroPrompt(lessonTitle: string): string {
  return `Hero illustration for a coding lesson titled "${lessonTitle}". An open laptop showing colorful abstract code lines, a glowing lightbulb and a floating graduation cap nearby, a dashed orbit ring with sparkles around the scene. ${ILLUSTRATION_STYLE}. Wide 16:10 composition with the focal point right of center.`;
}

export type ConceptScenario =
  | 'coffee'
  | 'bank'
  | 'restaurant'
  | 'cricket'
  | 'school'
  | 'cart';

const CONCEPT_SCENES: Record<ConceptScenario, string> = {
  coffee:
    'a takeaway coffee cup with a handwritten name label, gentle steam curls rising',
  bank: 'a round bank vault door with a radial handle and a golden key floating beside it',
  restaurant:
    'a silver serving cloche on a counter with a recipe card floating above it, steps ticked off',
  cricket:
    'a stadium scoreboard showing a score, with a cricket bat and a ball mid-flight',
  school:
    'a classroom blackboard with chalk lines and an A+ grade, a graduation cap floating beside it',
  cart: 'a shopping cart holding three numbered parcels (0, 1, 2) neatly in order',
};

export function buildConceptPrompt(scenario: ConceptScenario, concept: string): string {
  return `Concept illustration explaining "${concept}" through a real-life metaphor: ${CONCEPT_SCENES[scenario]}. ${ILLUSTRATION_STYLE}. Square composition, single focal object, room for a caption below.`;
}

/** Named recurring characters so every lesson features the same cast. */
export const CHARACTER_PROMPTS = {
  py: `Mascot character "Py": a friendly cartoon python snake, emerald green body coiled in a neat spiral, big round white eyes with dark pupils, a small smile with a tiny pink tongue, wearing a violet graduation cap with an amber tassel. ${ILLUSTRATION_STYLE}. Centered portrait, square composition.`,
  mentorBot: `Mascot character "Mentor Bot": a friendly rounded robot tutor with a sky-blue head, violet body, glowing antenna tip, and a floating amber chat bubble containing a sparkle. ${ILLUSTRATION_STYLE}. Centered portrait, square composition.`,
} as const;

export function buildInfographicPrompt(stepTitles: string[]): string {
  return `Horizontal process infographic with ${stepTitles.length} steps: ${stepTitles.join(
    ' → ',
  )}. Each step is a gradient circle node with a simple line icon, connected by a thin gradient line. ${ILLUSTRATION_STYLE}. Wide banner composition, evenly spaced nodes.`;
}

export function buildIconPrompt(subject: string): string {
  return `Single minimal icon of ${subject}. Rounded 2.5px strokes, gradient fill from sky blue to indigo, subtle glow. ${ILLUSTRATION_STYLE}. Perfectly centered in a square, generous padding, no background shape.`;
}
