import { Button, cn } from '@learnverse/ui';
import { ArrowUp, Sparkles } from 'lucide-react';
import { useCallback, type FormEvent, type KeyboardEvent } from 'react';

export function AiMentorComposer({
  value,
  onChange,
  onSend,
  disabled,
  placeholder = 'Ask the mentor anything…',
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const submit = useCallback(
    (event?: FormEvent) => {
      event?.preventDefault();
      if (!value.trim() || disabled) return;
      onSend();
    },
    [disabled, onSend, value],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <form
      onSubmit={submit}
      className="border-t border-border/80 bg-surface/90 p-3 backdrop-blur-md"
    >
      <div
        className={cn(
          'flex items-end gap-2 rounded-2xl border border-border bg-background-subtle/80 p-2 shadow-inner',
          'focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/15',
        )}
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-primary-foreground">
          <Sparkles className="h-4 w-4" aria-hidden />
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          placeholder={placeholder}
          disabled={disabled}
          aria-label="Message AI Mentor"
          className="max-h-28 min-h-[36px] flex-1 resize-none bg-transparent py-2 text-body-sm text-foreground outline-none placeholder:text-foreground-muted"
        />
        <Button
          type="submit"
          size="icon-sm"
          disabled={disabled || !value.trim()}
          aria-label="Send message"
          className="shrink-0 rounded-xl"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
      </div>
      <p className="mt-2 px-1 text-center text-[11px] text-foreground-muted">
        Enter to send · Shift+Enter for a new line
      </p>
    </form>
  );
}
