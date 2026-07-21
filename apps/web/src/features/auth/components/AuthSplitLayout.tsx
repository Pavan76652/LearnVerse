import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AuthHeroPanel } from './AuthHeroPanel';
import '../styles/auth-split.css';

interface AuthSplitLayoutProps {
  title: string;
  subtitle: string;
  heroHeadline: string;
  heroSupporting: string;
  children: ReactNode;
}

/**
 * Premium 60/40 auth shell for Login & Signup only.
 * Left: brand + illustration. Right: form. Does not replace AuthLayout.
 */
export function AuthSplitLayout({
  title,
  subtitle,
  heroHeadline,
  heroSupporting,
  children,
}: AuthSplitLayoutProps) {
  return (
    <div className="lv-auth-split min-h-screen bg-[var(--auth-panel)] text-[var(--auth-label)]">
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <AuthHeroPanel headline={heroHeadline} supporting={heroSupporting} />

        <section className="relative flex min-h-screen flex-col justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
          <div className="mb-10 flex items-center justify-between lg:hidden">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--auth-label)] text-xs font-semibold text-[var(--auth-panel)]">
                LV
              </span>
              <span className="lv-auth-display text-xl text-[var(--auth-label)]">LearnVerse</span>
            </Link>
          </div>

          <div className="mx-auto w-full max-w-[400px]">
            <header className="mb-8 space-y-2">
              <h1 className="text-[1.75rem] font-semibold tracking-tight text-[var(--auth-label)] sm:text-[1.875rem]">
                {title}
              </h1>
              <p className="text-[15px] leading-relaxed text-[var(--auth-muted)]">{subtitle}</p>
            </header>

            {children}
          </div>
        </section>
      </div>
    </div>
  );
}

export function GoogleMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.4c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.7z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1C3.4 21.3 7.4 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.4 14.4c-.2-.7-.4-1.4-.4-2.4s.1-1.7.4-2.4V6.5H1.4C.5 8.2 0 10 0 12s.5 3.8 1.4 5.5l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.5 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.4 0 3.4 2.7 1.4 6.5l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"
      />
    </svg>
  );
}

export function GitHubMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.39.6.11.82-.26.82-.58v-2.02c-3.34.73-4.03-1.61-4.03-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.85 1.24 1.85 1.24 1.07 1.84 2.81 1.31 3.5 1 .11-.78.42-1.31.76-1.61-2.66-.3-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23.96-.27 1.98-.4 3-.4s2.04.13 3 .4c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.8 5.62-5.47 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.82.58C20.56 21.8 24 17.3 24 12 24 5.37 18.63 0 12 0z" />
    </svg>
  );
}
