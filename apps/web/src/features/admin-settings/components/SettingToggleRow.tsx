import { Text, cn } from '@learnverse/ui';

export interface SettingToggleRowProps {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

/** Accessible toggle row for boolean platform settings. */
export function SettingToggleRow({
  id,
  label,
  description,
  checked,
  onChange,
  disabled,
}: SettingToggleRowProps) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 rounded-xl border border-border/60 bg-background-subtle/40 px-4 py-3.5',
        disabled && 'opacity-60',
      )}
    >
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer text-body-sm font-medium text-foreground">
          {label}
        </label>
        {description ? (
          <Text size="sm" className="mt-0.5 text-foreground-muted">
            {description}
          </Text>
        ) : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'lv-focus-ring relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors duration-fast',
          checked ? 'bg-primary' : 'bg-border',
          disabled && 'cursor-not-allowed',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow-sm transition-transform duration-fast',
            checked ? 'translate-x-5' : 'translate-x-0.5',
          )}
        />
      </button>
    </div>
  );
}
