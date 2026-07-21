import { useEffect } from 'react';

/** Sets document.title for SEO and tab clarity. Restores previous title on unmount. */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    const previous = document.title;
    document.title = title.includes('LearnVerse') ? title : `${title} · LearnVerse`;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
