import { useEffect } from 'react';
import { useAiMentorChat } from '../hooks/use-ai-mentor-chat';
import { AiMentorFab } from './AiMentorFab';
import { AiMentorPanel } from './AiMentorPanel';

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

/**
 * Floating AI Mentor chat interface (UI-only).
 * Local stub replies — no backend AI provider integration.
 */
export function AiMentorAssistant() {
  const chat = useAiMentorChat();
  const { open, toggleAssistant, closeAssistant } = chat;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'm') {
        if (isTypingTarget(event.target)) return;
        event.preventDefault();
        toggleAssistant();
      }
      if (event.key === 'Escape' && open) {
        closeAssistant();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, toggleAssistant, closeAssistant]);

  return (
    <div id="ai-mentor-panel">
      <AiMentorPanel chat={chat} />
      <AiMentorFab open={open} onToggle={toggleAssistant} />
    </div>
  );
}
