import { type HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

export interface ColorSwatchProps extends HTMLAttributes<HTMLDivElement> {
  name: string;
  value: string;
  textColor?: string;
}

export function ColorSwatch({ name, value, textColor, className, ...props }: ColorSwatchProps) {
  return (
    <div className={cn('overflow-hidden rounded-lv border border-border', className)} {...props}>
      <div className="h-16" style={{ backgroundColor: value }} />
      <div className="p-2">
        <p className="text-caption font-medium text-foreground">{name}</p>
        <p className="font-mono text-caption text-foreground-muted" style={{ color: textColor }}>
          {value}
        </p>
      </div>
    </div>
  );
}

export interface ColorPaletteProps extends HTMLAttributes<HTMLDivElement> {
  palette: Record<string, string>;
  columns?: number;
}

export function ColorPalette({ palette, columns = 4, className, ...props }: ColorPaletteProps) {
  return (
    <div
      className={cn('grid gap-4', className)}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      {...props}
    >
      {Object.entries(palette).map(([name, value]) => (
        <ColorSwatch key={name} name={name} value={value} />
      ))}
    </div>
  );
}
