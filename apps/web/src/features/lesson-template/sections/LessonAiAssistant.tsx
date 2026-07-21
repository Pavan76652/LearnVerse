import { useState } from 'react';
import { Button, Text } from '@learnverse/ui';
import { Lightbulb, MessageCircle, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { MasterLessonAiAssistantConfig } from '../types/master-lesson-document';

const DEFAULT_ACTIONS = [
  { id: 'explain', label: 'Explain', prompt: 'Explain this concept simply.' },
  { id: 'hint', label: 'Hint', prompt: 'Give me a small hint without the full answer.' },
  { id: 'example', label: 'Example', prompt: 'Show a short example.' },
  { id: 'ask', label: 'Ask AI', prompt: '' },
] as const;

/**
 * Minimal floating AI assistant — quick actions only, not a large chatbot.
 */
export function LessonAiAssistant({ config }: { config?: MasterLessonAiAssistantConfig }) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [askMode, setAskMode] = useState(false);
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState<string | null>(null);
  const actions = config?.actions?.length ? config.actions : [...DEFAULT_ACTIONS];

  const runAction = (action: { id: string; label: string; prompt: string }) => {
    if (action.id === 'ask' || !action.prompt) {
      setAskMode(true);
      setReply(null);
      return;
    }
    setAskMode(false);
    setReply(
      [
        `${action.label}`,
        '',
        action.prompt,
        '',
        '— AI mentor placeholder. Wire your tutor API when ready.',
      ].join('\n'),
    );
  };

  const submitAsk = () => {
    const q = question.trim();
    if (!q) return;
    setReply(
      [
        'You asked:',
        q,
        '',
        'A short answer will appear here once the mentor provider is connected.',
      ].join('\n'),
    );
    setQuestion('');
    setAskMode(false);
  };

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2 sm:bottom-8 sm:right-8">
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 6, scale: 0.96 }}
            className="pointer-events-auto w-[min(100vw-2rem,18rem)] overflow-hidden rounded-2xl border border-border/70 bg-surface/95 p-3 shadow-xl backdrop-blur-xl"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-600">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden />
                </span>
                <Text size="sm" className="font-semibold">
                  Quick help
                </Text>
              </div>
              <button
                type="button"
                className="rounded-lg p-1 text-foreground-muted hover:bg-background-subtle"
                aria-label="Close assistant"
                onClick={() => {
                  setOpen(false);
                  setAskMode(false);
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {actions.map((action) => (
                <Button
                  key={action.id}
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-9 justify-start gap-1.5 text-xs"
                  onClick={() => runAction(action)}
                >
                  {action.id === 'hint' ? (
                    <Lightbulb className="h-3.5 w-3.5" />
                  ) : (
                    <MessageCircle className="h-3.5 w-3.5" />
                  )}
                  {action.label}
                </Button>
              ))}
            </div>

            {askMode ? (
              <div className="mt-2 space-y-2">
                <label className="block">
                  <span className="sr-only">Ask a question</span>
                  <textarea
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    rows={2}
                    placeholder="Ask one short question…"
                    className="lv-focus-ring w-full resize-none rounded-xl border border-border/70 bg-background/70 px-2.5 py-2 text-xs"
                  />
                </label>
                <Button type="button" size="sm" className="w-full" onClick={submitAsk} disabled={!question.trim()}>
                  Send
                </Button>
              </div>
            ) : null}

            {reply ? (
              <Text
                size="sm"
                className="mt-2 max-h-28 overflow-auto rounded-xl border border-border/50 bg-background/60 px-2.5 py-2 whitespace-pre-wrap text-foreground-secondary"
              >
                {reply}
              </Text>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <button
        type="button"
        className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full border border-border/70 bg-surface/95 text-sky-600 shadow-lg backdrop-blur-xl transition hover:scale-[1.03] hover:bg-surface"
        aria-label={open ? 'Close lesson assistant' : 'Open lesson assistant'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
      </button>
    </div>
  );
}
