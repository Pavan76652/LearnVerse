import { Toaster as SonnerToaster } from 'sonner';
import { cn } from '../lib/cn';

export interface ToastProviderProps {
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  richColors?: boolean;
  closeButton?: boolean;
  className?: string;
}

export function ToastProvider({
  position = 'bottom-right',
  richColors = true,
  closeButton = true,
  className,
}: ToastProviderProps) {
  return (
    <SonnerToaster
      position={position}
      richColors={richColors}
      closeButton={closeButton}
      toastOptions={{
        classNames: {
          toast: cn(
            'group rounded-lv-xl border border-border bg-surface text-foreground shadow-lv-lg',
            className,
          ),
          title: 'text-body-sm font-medium',
          description: 'text-caption text-foreground-muted',
          actionButton: 'lv-focus-ring bg-primary text-primary-foreground',
          cancelButton: 'lv-focus-ring bg-background-subtle text-foreground',
        },
      }}
    />
  );
}
