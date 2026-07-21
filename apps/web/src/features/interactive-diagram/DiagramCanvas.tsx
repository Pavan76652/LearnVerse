import { useId, useState } from 'react';
import { cn } from '@learnverse/utils';
import { motion, useReducedMotion } from 'framer-motion';
import {
  DIAGRAM_TONES,
  type DiagramArrow,
  type DiagramPart,
  type DiagramShape,
  type DiagramTone,
  type InteractiveDiagramData,
} from './types';

export interface DiagramCanvasProps {
  data: InteractiveDiagramData;
  activePartIds: ReadonlySet<string>;
  activeArrowIds: ReadonlySet<string>;
  dimInactive: boolean;
  selectedId: string | null;
  onPartSelect: (part: DiagramPart) => void;
  className?: string;
}

function shapeCenter(shape: DiagramShape): { x: number; y: number } {
  switch (shape.kind) {
    case 'rect':
      return { x: shape.x + shape.width / 2, y: shape.y + shape.height / 2 };
    case 'circle':
    case 'ellipse':
      return { x: shape.cx, y: shape.cy };
    case 'path':
    case 'polygon':
      return { x: 0, y: 0 };
  }
}

function Shape({ shape, className }: { shape: DiagramShape; className: string }) {
  const common = { className, strokeWidth: 2, vectorEffect: 'non-scaling-stroke' as const };
  switch (shape.kind) {
    case 'rect':
      return <rect {...shape} {...common} />;
    case 'circle':
      return <circle {...shape} {...common} />;
    case 'ellipse':
      return <ellipse {...shape} {...common} />;
    case 'path':
      return <path d={shape.d} {...common} />;
    case 'polygon':
      return <polygon points={shape.points} {...common} />;
  }
}

function HoverLabel({ part }: { part: DiagramPart }) {
  const position = part.labelPosition ?? shapeCenter(part.shape);
  const description =
    part.description && part.description.length > 38
      ? `${part.description.slice(0, 38)}…`
      : part.description;
  const width = Math.max(
    80,
    Math.min(250, Math.max(part.label.length, description?.length ?? 0) * 6.5 + 22),
  );
  const height = description ? 44 : 28;
  return (
    <g
      className="pointer-events-none"
      transform={`translate(${position.x - width / 2} ${position.y - height - 10})`}
      aria-hidden
    >
      <rect
        width={width}
        height={height}
        rx={9}
        className="fill-surface stroke-border"
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
      <text
        x={width / 2}
        y={18}
        textAnchor="middle"
        className="fill-foreground text-[11px] font-semibold"
      >
        {part.label}
      </text>
      {description ? (
        <text
          x={width / 2}
          y={33}
          textAnchor="middle"
          className="fill-foreground-muted text-[9px]"
        >
          {description}
        </text>
      ) : null}
    </g>
  );
}

function ClickablePart({
  part,
  active,
  selected,
  dimmed,
  onSelect,
}: {
  part: DiagramPart;
  active: boolean;
  selected: boolean;
  dimmed: boolean;
  onSelect: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const tone = DIAGRAM_TONES[part.tone ?? 'primary'];
  const emphasized = active || selected;

  return (
    <motion.g
      role="button"
      tabIndex={0}
      aria-label={part.description ? `${part.label}: ${part.description}` : part.label}
      aria-pressed={selected}
      className="cursor-pointer outline-none"
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{
        opacity: dimmed ? 0.2 : 1,
        scale: emphasized && !reduceMotion ? 1.025 : 1,
      }}
      whileHover={reduceMotion ? undefined : { scale: 1.035 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}
    >
      <Shape
        shape={part.shape}
        className={cn(
          'transition-colors duration-200 focus-visible:stroke-[3px]',
          emphasized ? tone.selected : tone.part,
        )}
      />
      {emphasized ? (
        <Shape
          shape={part.shape}
          className="fill-transparent stroke-white/70"
        />
      ) : null}
      {hovered ? <HoverLabel part={part} /> : null}
    </motion.g>
  );
}

function AnimatedArrow({
  arrow,
  active,
  dimmed,
  markerId,
}: {
  arrow: DiagramArrow;
  active: boolean;
  dimmed: boolean;
  markerId: string;
}) {
  const reduceMotion = useReducedMotion();
  const tone = DIAGRAM_TONES[arrow.tone ?? 'primary'];
  return (
    <motion.path
      d={arrow.d}
      fill="none"
      stroke={active ? tone.stroke : 'currentColor'}
      strokeWidth={active ? 2.5 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      markerEnd={arrow.directed === false ? undefined : `url(#${markerId})`}
      className={active ? undefined : 'text-foreground-muted/50'}
      initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
      animate={{
        pathLength: 1,
        opacity: dimmed ? 0.12 : active ? 1 : 0.65,
        strokeDashoffset: active && !reduceMotion ? [0, -18] : 0,
      }}
      strokeDasharray={active ? '6 6' : undefined}
      transition={
        active && !reduceMotion
          ? {
              pathLength: { duration: 0.5, ease: 'easeOut' },
              opacity: { duration: 0.2 },
              strokeDashoffset: { duration: 1.1, repeat: Infinity, ease: 'linear' },
            }
          : { duration: reduceMotion ? 0 : 0.4, ease: 'easeOut' }
      }
      vectorEffect="non-scaling-stroke"
    />
  );
}

/** Responsive SVG renderer used by the Interactive Diagram Engine. */
export function DiagramCanvas({
  data,
  activePartIds,
  activeArrowIds,
  dimInactive,
  selectedId,
  onPartSelect,
  className,
}: DiagramCanvasProps) {
  const uid = useId().replace(/:/g, '');
  const [, , width, height] = data.viewBox;
  const tones = Object.keys(DIAGRAM_TONES) as DiagramTone[];

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl border border-border/60 bg-background/40',
        className,
      )}
    >
      <svg
        viewBox={data.viewBox.join(' ')}
        className="block h-auto w-full"
        style={{ aspectRatio: `${width} / ${height}` }}
        role="group"
        aria-label={data.title ?? 'Interactive diagram'}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {tones.map((tone) => {
            const id = `${uid}-${tone}`;
            return (
              <marker
                key={tone}
                id={id}
                viewBox="0 0 8 8"
                refX="7"
                refY="4"
                markerWidth="7"
                markerHeight="7"
                orient="auto"
              >
                <path d="M0 0 L8 4 L0 8 Z" fill={DIAGRAM_TONES[tone].stroke} />
              </marker>
            );
          })}
          <marker
            id={`${uid}-muted`}
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerWidth="7"
            markerHeight="7"
            orient="auto"
          >
            <path d="M0 0 L8 4 L0 8 Z" className="fill-foreground-muted/60" />
          </marker>
        </defs>

        {data.background}

        <g aria-hidden>
          {(data.arrows ?? []).map((arrow) => {
            const active = activeArrowIds.has(arrow.id);
            const tone = arrow.tone ?? 'primary';
            return (
              <AnimatedArrow
                key={arrow.id}
                arrow={arrow}
                active={active}
                dimmed={dimInactive && activeArrowIds.size > 0 && !active}
                markerId={active ? `${uid}-${tone}` : `${uid}-muted`}
              />
            );
          })}
        </g>

        <g>
          {data.parts.map((part) => {
            const active = activePartIds.has(part.id);
            return (
              <ClickablePart
                key={part.id}
                part={part}
                active={active}
                selected={selectedId === part.id}
                dimmed={dimInactive && activePartIds.size > 0 && !active}
                onSelect={() => onPartSelect(part)}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}
