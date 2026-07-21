import { Menu, X } from 'lucide-react';
import { type HTMLAttributes, type ReactNode, useState } from 'react';
import { cn } from '../lib/cn';
import { Button } from './button';

export interface NavbarProps extends HTMLAttributes<HTMLElement> {
  logo?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  sticky?: boolean;
}

export function Navbar({
  logo,
  children,
  actions,
  sticky = true,
  className,
  ...props
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className={cn(
        'z-40 w-full border-b border-border bg-surface/80 backdrop-blur-glass',
        sticky && 'sticky top-0',
        className,
      )}
      {...props}
    >
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        <div className="flex min-w-0 items-center gap-3">
          {logo}
        </div>

        <div className="hidden flex-1 items-center justify-center gap-1 md:flex">{children}</div>

        <div className="hidden items-center gap-2 md:flex">{actions}</div>

        <Button
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </nav>

      {mobileOpen && (
        <div
          id="mobile-nav"
          className="animate-lv-slide-up border-t border-border bg-surface px-4 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">{children}</div>
          {actions && <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">{actions}</div>}
        </div>
      )}
    </header>
  );
}

export function NavbarLink({
  active = false,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLAnchorElement> & { active?: boolean; href?: string }) {
  return (
    <a
      className={cn(
        'lv-focus-ring rounded-lv px-3 py-2 text-body-sm font-medium transition-colors duration-fast',
        active
          ? 'bg-primary-subtle text-primary'
          : 'text-foreground-secondary hover:bg-background-subtle hover:text-foreground',
        className,
      )}
      aria-current={active ? 'page' : undefined}
      {...props}
    >
      {children}
    </a>
  );
}

export function NavbarBrand({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLAnchorElement> & { href?: string }) {
  return (
    <a
      className={cn(
        'lv-focus-ring flex items-center gap-2 rounded-lv text-h4 font-bold text-foreground',
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}
