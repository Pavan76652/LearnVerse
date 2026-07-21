import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

interface ResizablePanelsProps {
  direction?: 'horizontal' | 'vertical';
  defaultSizes?: [number, number];
  minSizes?: [number, number];
  className?: string;
  left: ReactNode;
  right: ReactNode;
}

export function ResizablePanels({
  direction = 'horizontal',
  defaultSizes = [55, 45],
  minSizes = [25, 25],
  className = '',
  left,
  right,
}: ResizablePanelsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sizes, setSizes] = useState(defaultSizes);
  const dragging = useRef(false);

  const clampSize = useCallback(
    (pct: number) => Math.min(100 - minSizes[1]!, Math.max(minSizes[0]!, pct)),
    [minSizes],
  );

  const onPointerDown = useCallback(() => {
    dragging.current = true;
    document.body.style.cursor = direction === 'horizontal' ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';
  }, [direction]);

  const onPointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const total = direction === 'horizontal' ? rect.width : rect.height;
      const pos = direction === 'horizontal' ? e.clientX - rect.left : e.clientY - rect.top;
      const pct = clampSize((pos / total) * 100);
      setSizes([pct, 100 - pct]);
    },
    [clampSize, direction],
  );

  const onPointerUp = useCallback(() => {
    dragging.current = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, []);

  useEffect(() => {
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [onPointerMove, onPointerUp]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const step = event.shiftKey ? 10 : 2;
      const isHorizontal = direction === 'horizontal';
      let next: number | null = null;

      if (isHorizontal) {
        if (event.key === 'ArrowLeft') next = clampSize(sizes[0]! - step);
        if (event.key === 'ArrowRight') next = clampSize(sizes[0]! + step);
      } else {
        if (event.key === 'ArrowUp') next = clampSize(sizes[0]! - step);
        if (event.key === 'ArrowDown') next = clampSize(sizes[0]! + step);
      }

      if (event.key === 'Home') next = minSizes[0]!;
      if (event.key === 'End') next = 100 - minSizes[1]!;

      if (next === null) return;
      event.preventDefault();
      setSizes([next, 100 - next]);
    },
    [clampSize, direction, minSizes, sizes],
  );

  const isHorizontal = direction === 'horizontal';

  return (
    <div
      ref={containerRef}
      className={`flex ${isHorizontal ? 'flex-row' : 'flex-col'} min-h-0 min-w-0 flex-1 ${className}`}
    >
      <div
        className="min-h-0 min-w-0 overflow-hidden"
        style={isHorizontal ? { width: `${sizes[0]}%` } : { height: `${sizes[0]}%` }}
      >
        {left}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-orientation={isHorizontal ? 'vertical' : 'horizontal'}
        aria-label="Resize panels"
        aria-valuemin={minSizes[0]}
        aria-valuemax={100 - minSizes[1]!}
        aria-valuenow={Math.round(sizes[0]!)}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
        className={`lv-focus-ring shrink-0 bg-border transition-colors hover:bg-primary/40 ${
          isHorizontal ? 'w-1.5 cursor-col-resize' : 'h-1.5 cursor-row-resize'
        }`}
      />
      <div
        className="min-h-0 min-w-0 flex-1 overflow-hidden"
        style={isHorizontal ? { width: `${sizes[1]}%` } : { height: `${sizes[1]}%` }}
      >
        {right}
      </div>
    </div>
  );
}
