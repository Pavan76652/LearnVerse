import { BookOpen } from 'lucide-react';
import { cn } from '@learnverse/utils';

/** CMS-driven brand mark — resolves iconKey without hardcoding course content. */
export function CourseBrandMark({
  iconKey,
  className,
}: {
  iconKey?: string | null;
  className?: string;
}) {
  const key = iconKey?.toLowerCase() ?? '';

  if (key === 'python') {
    return (
      <svg
        viewBox="0 0 64 64"
        className={cn('shrink-0', className)}
        role="img"
        aria-label="Python"
      >
        <path
          fill="#3776AB"
          d="M31.9 6c-11.2 0-10.5 4.9-10.5 4.9l.01 5.1h10.7v1.5H15.7S6 16.7 6 28.9s8.5 11.9 8.5 11.9h5.1v-5.7s-.3-6.8 6.7-6.8h11.5s6.5.1 6.5-6.3V11s1-5 10.2-5H31.9zm-6.1 3.7c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2z"
        />
        <path
          fill="#FFD43B"
          d="M32.1 58c11.2 0 10.5-4.9 10.5-4.9l-.01-5.1H31.9v-1.5h16.6S58 47.3 58 35.1 49.5 23.2 49.5 23.2h-5.1v5.7s.3 6.8-6.7 6.8H26.2s-6.5-.1-6.5 6.3V53s-1 5-10.2 5h22.6zm6.1-3.7c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"
        />
      </svg>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-2xl bg-sky-500/10 text-sky-700',
        className,
      )}
      aria-hidden
    >
      <BookOpen className="h-1/2 w-1/2" />
    </span>
  );
}
