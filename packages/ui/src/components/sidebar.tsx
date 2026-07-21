import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type HTMLAttributes, type ReactNode, useState } from 'react';
import { cn } from '../lib/cn';
import { Button } from './button';

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  header?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  collapsible?: boolean;
}

export function Sidebar({
  header,
  footer,
  children,
  collapsed: controlledCollapsed,
  onCollapsedChange,
  collapsible = true,
  className,
  ...props
}: SidebarProps) {
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const collapsed = controlledCollapsed ?? internalCollapsed;

  const toggle = () => {
    const next = !collapsed;
    setInternalCollapsed(next);
    onCollapsedChange?.(next);
  };

  return (
    <aside
      className={cn(
        'flex h-full flex-col border-r border-border bg-surface transition-all duration-normal',
        collapsed ? 'w-[72px]' : 'w-64',
        className,
      )}
      aria-label="Sidebar navigation"
      {...props}
    >
      <div className={cn('flex items-center border-b border-border p-4', collapsed && 'justify-center')}>
        {!collapsed && <div className="min-w-0 flex-1">{header}</div>}
        {collapsible && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto p-3">{children}</nav>

      {footer && (
        <div className={cn('border-t border-border p-3', collapsed && 'flex justify-center')}>
          {footer}
        </div>
      )}
    </aside>
  );
}

export function SidebarSection({
  title,
  collapsed,
  children,
  className,
}: {
  title?: string;
  collapsed?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('mb-4', className)}>
      {title && !collapsed && (
        <p className="mb-2 px-3 text-caption font-semibold uppercase tracking-wider text-foreground-muted">
          {title}
        </p>
      )}
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  );
}

export function SidebarItem({
  active = false,
  icon,
  collapsed,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLAnchorElement> & {
  active?: boolean;
  icon?: ReactNode;
  collapsed?: boolean;
  href?: string;
}) {
  return (
    <a
      className={cn(
        'lv-focus-ring flex items-center gap-3 rounded-lv px-3 py-2.5 text-body-sm font-medium transition-colors duration-fast',
        active
          ? 'bg-primary-subtle text-primary'
          : 'text-foreground-secondary hover:bg-background-subtle hover:text-foreground',
        collapsed && 'justify-center px-2',
        className,
      )}
      aria-current={active ? 'page' : undefined}
      title={collapsed && typeof children === 'string' ? children : undefined}
      {...props}
    >
      {icon && <span className="shrink-0" aria-hidden="true">{icon}</span>}
      {!collapsed && <span className="truncate">{children}</span>}
    </a>
  );
}
