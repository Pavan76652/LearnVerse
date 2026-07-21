interface PythonStdinPanelProps {
  value: string;
  onChange: (value: string) => void;
}

export function PythonStdinPanel({ value, onChange }: PythonStdinPanelProps) {
  return (
    <div className="border-t border-border bg-background-subtle/50 p-2">
      <label htmlFor="python-stdin" className="mb-1 block text-label uppercase tracking-wide text-foreground-muted">
        Program Input (stdin)
      </label>
      <textarea
        id="python-stdin"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        placeholder="Enter input for input() calls — one value per line"
        className="w-full resize-y rounded-lv border border-border bg-surface px-3 py-2 font-mono text-body-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
        spellCheck={false}
      />
    </div>
  );
}
