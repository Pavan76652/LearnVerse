import type { ExplanationLevel, TutorMode } from '@learnverse/types';
import { EXPLANATION_LEVEL_LABELS, TUTOR_MODE_LABELS } from '@learnverse/types';
import { Text } from '@learnverse/ui';

const selectClassName =
  'w-full rounded-lv border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary';

export interface TutorModeSelectProps {
  mode: TutorMode;
  explanationLevel: ExplanationLevel;
  onModeChange: (mode: TutorMode) => void;
  onExplanationLevelChange: (level: ExplanationLevel) => void;
}

export function TutorModeSelect({
  mode,
  explanationLevel,
  onModeChange,
  onExplanationLevelChange,
}: TutorModeSelectProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-1">
        <Text size="sm" className="font-medium">
          Tutor mode
        </Text>
        <select
          className={selectClassName}
          value={mode}
          onChange={(event) => onModeChange(event.target.value as TutorMode)}
          aria-label="Tutor mode"
        >
          {(Object.keys(TUTOR_MODE_LABELS) as TutorMode[]).map((key) => (
            <option key={key} value={key}>
              {TUTOR_MODE_LABELS[key]}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-1">
        <Text size="sm" className="font-medium">
          Explanation level
        </Text>
        <select
          className={selectClassName}
          value={explanationLevel}
          onChange={(event) => onExplanationLevelChange(event.target.value as ExplanationLevel)}
          aria-label="Explanation level"
        >
          {(Object.keys(EXPLANATION_LEVEL_LABELS) as ExplanationLevel[]).map((key) => (
            <option key={key} value={key}>
              {EXPLANATION_LEVEL_LABELS[key]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
