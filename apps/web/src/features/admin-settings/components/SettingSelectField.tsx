import { Text, cn } from '@learnverse/ui';

export interface SettingSelectOption {
  value: string;
  label: string;
  description?: string;
}

export interface SettingSelectFieldProps {
  id: string;
  label: string;
  hint?: string;
  value: string;
  options: SettingSelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

/** Labeled native select styled for admin settings forms. */
export function SettingSelectField({
  id,
  label,
  hint,
  value,
  options,
  onChange,
  disabled,
  className,
}: SettingSelectFieldProps) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="text-body-sm font-medium text-foreground">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'lv-focus-ring h-10 w-full rounded-lv border border-border bg-surface px-3 text-body-sm text-foreground',
          'disabled:cursor-not-allowed disabled:opacity-60',
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint ? (
        <Text size="caption" className="text-foreground-muted">
          {hint}
        </Text>
      ) : null}
    </div>
  );
}
