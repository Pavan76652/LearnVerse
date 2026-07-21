import { Button, cn } from '@learnverse/ui';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { History, Plus, Sparkles, X } from 'lucide-react';
import { useRef } from 'react';
import { useFocusTrap } from '../../../hooks/useFocusTrap';
import type { AiMentorChatController } from '../hooks/use-ai-mentor-chat';
import { AiMentorComposer } from './AiMentorComposer';
import { AiMentorConversationList } from './AiMentorConversationList';
import { AiMentorMessageList } from './AiMentorMessageList';
import { AiMentorQuickActions } from './AiMentorQuickActions';

export function AiMentorPanel({ chat }: { chat: AiMentorChatController }) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(chat.open, panelRef);

  const title =
    chat.view === 'history'
      ? 'Recent conversations'
      : chat.activeConversation?.title ?? 'AI Mentor';

  return (
    <AnimatePresence>
      {chat.open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close AI Mentor backdrop"
            className="fixed inset-0 z-[58] bg-black/25 backdrop-blur-[2px] sm:bg-transparent sm:backdrop-blur-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            onClick={chat.closeAssistant}
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="AI Mentor assistant"
            className={cn(
              'fixed z-[59] flex flex-col overflow-hidden border border-border bg-surface shadow-lv-xl',
              'inset-3 sm:inset-auto sm:bottom-20 sm:right-5 sm:h-[min(640px,calc(100vh-6.5rem))] sm:w-[min(400px,calc(100vw-2.5rem))]',
              'rounded-lv-2xl',
            )}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 24, scale: 0.96 }
            }
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.97 }
            }
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          >
            <header className="shrink-0 border-b border-border px-4 py-3.5">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lv bg-primary text-primary-foreground">
                  <Sparkles className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-sm font-semibold tracking-tight">{title}</p>
                  <p className="text-caption text-foreground-muted">Ask anything about your learning</p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="New chat"
                    onClick={chat.startNewChat}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Conversation history"
                    aria-pressed={chat.view === 'history'}
                    onClick={() =>
                      chat.view === 'history' ? chat.setView(chat.activeId ? 'chat' : 'home') : chat.openHistory()
                    }
                  >
                    <History className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Close AI Mentor"
                    onClick={chat.closeAssistant}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </header>

            <div className="flex min-h-0 flex-1 flex-col">
              {chat.view === 'history' ? (
                <AiMentorConversationList
                  conversations={chat.recentConversations}
                  activeId={chat.activeId}
                  onSelect={chat.selectConversation}
                  onDelete={chat.deleteConversation}
                />
              ) : chat.view === 'home' ? (
                <div className="flex-1 space-y-5 overflow-y-auto px-4 py-4">
                  <div>
                    <h2 className="text-body font-semibold tracking-tight">How can I help?</h2>
                    <p className="mt-1 text-body-sm text-foreground-muted">
                      Choose a starting point or type below.
                    </p>
                  </div>

                  <AiMentorQuickActions
                    actions={chat.quickActions.slice(0, 4)}
                    onSelect={chat.applyQuickAction}
                  />

                  {chat.recentConversations.length > 0 ? (
                    <section aria-labelledby="mentor-recent">
                      <div className="mb-2 flex items-center justify-between">
                        <h3
                          id="mentor-recent"
                          className="text-caption font-medium text-foreground-muted"
                        >
                          Recent
                        </h3>
                        <button
                          type="button"
                          className="text-caption font-medium text-primary hover:underline"
                          onClick={chat.openHistory}
                        >
                          View all
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {chat.recentConversations.slice(0, 2).map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => chat.selectConversation(c.id)}
                            className="lv-focus-ring flex w-full items-center justify-between rounded-lv border border-border bg-background-subtle/40 px-3 py-2.5 text-left transition hover:bg-background-subtle"
                          >
                            <span className="truncate text-body-sm font-medium">{c.title}</span>
                          </button>
                        ))}
                      </div>
                    </section>
                  ) : null}
                </div>
              ) : (
                <AiMentorMessageList
                  messages={chat.activeConversation?.messages ?? []}
                  typing={chat.typing}
                />
              )}
            </div>

            {chat.view !== 'history' ? (
              <AiMentorComposer
                value={chat.draft}
                onChange={chat.setDraft}
                onSend={() => chat.sendMessage(chat.draft)}
                disabled={chat.typing}
                placeholder={
                  chat.view === 'home'
                    ? 'Ask a learning or code question…'
                    : 'Continue the conversation…'
                }
              />
            ) : null}
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}
