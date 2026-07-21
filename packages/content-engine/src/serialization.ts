import type { ContentBlockType, ContentBlockPayloadMap } from './types.js';

/** Maps legacy ContentBlockType values to canonical engine types. */
const LEGACY_TYPE_MAP: Record<string, ContentBlockType> = {
  markdown: 'paragraph',
  rich_text: 'paragraph',
  code: 'code_block',
  code_editor: 'code_playground',
  playground: 'code_playground',
  project: 'mini_project',
  notes: 'summary',
  interactive_diagram: 'interactive_diagram',
};

export function normalizeBlockType(type: string): ContentBlockType {
  if (type in LEGACY_TYPE_MAP) return LEGACY_TYPE_MAP[type]!;
  return type as ContentBlockType;
}

/** Serialize typed payload to legacy LessonContentBlock fields for backward compatibility. */
export function payloadToLegacyFields<T extends ContentBlockType>(
  type: T,
  payload: ContentBlockPayloadMap[T],
  title?: string | null,
): {
  title: string | null;
  content: string | null;
  contentJson: unknown | null;
  assetUrl: string | null;
  metadata: unknown | null;
} {
  switch (type) {
    case 'heading': {
      const p = payload as ContentBlockPayloadMap['heading'];
      return { title: p.text, content: null, contentJson: { level: p.level, anchor: p.anchor }, assetUrl: null, metadata: { level: p.level } };
    }
    case 'paragraph': {
      const p = payload as ContentBlockPayloadMap['paragraph'];
      return { title: title ?? null, content: p.markdown, contentJson: null, assetUrl: null, metadata: null };
    }
    case 'callout':
    case 'tip':
    case 'warning': {
      const p = payload as ContentBlockPayloadMap['callout'];
      return { title: p.title ?? title ?? null, content: p.markdown, contentJson: { variant: 'variant' in p ? p.variant : type }, assetUrl: null, metadata: { variant: 'variant' in p ? p.variant : type } };
    }
    case 'formula': {
      const p = payload as ContentBlockPayloadMap['formula'];
      return { title: title ?? null, content: p.latex, contentJson: { displayMode: p.displayMode, caption: p.caption }, assetUrl: null, metadata: null };
    }
    case 'code_block': {
      const p = payload as ContentBlockPayloadMap['code_block'];
      return { title: p.filename ?? title ?? null, content: p.code, contentJson: null, assetUrl: null, metadata: { language: p.language, showLineNumbers: p.showLineNumbers } };
    }
    case 'code_playground': {
      const p = payload as ContentBlockPayloadMap['code_playground'];
      return { title: title ?? null, content: p.starterCode, contentJson: { solutionCode: p.solutionCode, instructions: p.instructions, readOnly: p.readOnly }, assetUrl: null, metadata: { language: p.language } };
    }
    case 'image': {
      const p = payload as ContentBlockPayloadMap['image'];
      return { title: p.caption ?? title ?? null, content: p.alt, contentJson: { width: p.width, height: p.height }, assetUrl: p.url, metadata: null };
    }
    case 'video': {
      const p = payload as ContentBlockPayloadMap['video'];
      return { title: p.title ?? title ?? null, content: null, contentJson: { posterUrl: p.posterUrl, captionsUrl: p.captionsUrl }, assetUrl: p.url, metadata: null };
    }
    case 'audio': {
      const p = payload as ContentBlockPayloadMap['audio'];
      return { title: p.title ?? title ?? null, content: p.transcript ?? null, contentJson: null, assetUrl: p.url, metadata: null };
    }
    case 'animation': {
      const p = payload as ContentBlockPayloadMap['animation'];
      return { title: title ?? null, content: p.markdown ?? null, contentJson: { autoplay: p.autoplay }, assetUrl: p.assetUrl ?? null, metadata: null };
    }
    case 'flowchart':
    case 'mind_map': {
      const p = payload as ContentBlockPayloadMap['flowchart'];
      return { title: p.title ?? title ?? null, content: p.mermaid, contentJson: { mermaid: p.mermaid }, assetUrl: null, metadata: null };
    }
    case 'timeline':
    case 'table':
    case 'quiz':
    case 'assignment':
    case 'flashcards':
    case 'cheat_sheet':
    case 'interview_questions':
    case 'mini_project':
    case 'capstone_project':
    case 'ai_tutor':
    case 'download_resources':
    case 'external_links':
    case 'learning_objectives':
    case 'prerequisites':
    case 'summary':
    case 'interactive_diagram':
    case 'interactive_learning': {
      const p = payload as ContentBlockPayloadMap[typeof type];
      const pRecord = p as Record<string, unknown>;
      return {
        title: (pRecord.title as string | null | undefined) ?? title ?? null,
        content: 'markdown' in pRecord ? ((pRecord.markdown as string | null | undefined) ?? null) : null,
        contentJson: p,
        assetUrl: null,
        metadata: null,
      };
    }
    default:
      return { title: title ?? null, content: null, contentJson: payload, assetUrl: null, metadata: null };
  }
}

/** Deserialize legacy LessonContentBlock fields to typed payload. */
export function legacyFieldsToPayload(type: ContentBlockType, block: {
  title?: string | null;
  content?: string | null;
  contentJson?: unknown | null;
  assetUrl?: string | null;
  metadata?: unknown | null;
}): ContentBlockPayloadMap[ContentBlockType] {
  const json = (block.contentJson ?? {}) as Record<string, unknown>;
  const meta = (block.metadata ?? {}) as Record<string, unknown>;

  switch (type) {
    case 'heading':
      return {
        level: (json.level ?? meta.level ?? 2) as 1 | 2 | 3 | 4 | 5 | 6,
        text: block.title ?? 'Heading',
        anchor: (json.anchor as string | null) ?? null,
      };
    case 'paragraph':
      return { markdown: block.content ?? '' };
    case 'callout':
      return {
        variant: (meta.variant ?? json.variant ?? 'info') as 'info' | 'success' | 'warning' | 'danger' | 'neutral',
        title: block.title,
        markdown: block.content ?? '',
      };
    case 'tip':
    case 'warning':
      return { title: block.title ?? null, markdown: block.content ?? '' };
    case 'formula':
      return {
        latex: block.content ?? '',
        displayMode: (json.displayMode as boolean) ?? true,
        caption: (json.caption as string | null) ?? null,
      };
    case 'code_block':
      return {
        language: (meta.language as string) ?? 'javascript',
        code: block.content ?? '',
        filename: block.title,
        showLineNumbers: (meta.showLineNumbers as boolean) ?? true,
      };
    case 'code_playground':
      return {
        language: (meta.language as 'python' | 'javascript') ?? 'javascript',
        starterCode: block.content ?? '',
        solutionCode: (json.solutionCode as string | null) ?? null,
        instructions: (json.instructions as string | null) ?? null,
        readOnly: (json.readOnly as boolean) ?? false,
      };
    case 'image':
      return {
        url: block.assetUrl ?? '',
        alt: block.content ?? '',
        caption: block.title,
        width: (json.width as number | null) ?? null,
        height: (json.height as number | null) ?? null,
      };
    case 'video':
      return {
        url: block.assetUrl ?? '',
        title: block.title,
        posterUrl: (json.posterUrl as string | null) ?? null,
        captionsUrl: (json.captionsUrl as string | null) ?? null,
      };
    case 'audio':
      return {
        url: block.assetUrl ?? '',
        title: block.title,
        transcript: block.content,
      };
    case 'animation':
      return {
        markdown: block.content,
        assetUrl: block.assetUrl,
        autoplay: (json.autoplay as boolean) ?? false,
      };
    case 'flowchart':
    case 'mind_map':
      return {
        mermaid: block.content ?? (json.mermaid as string) ?? '',
        title: block.title,
      };
    default:
      if (block.contentJson && typeof block.contentJson === 'object') {
        return block.contentJson as ContentBlockPayloadMap[ContentBlockType];
      }
      return block.contentJson as ContentBlockPayloadMap[ContentBlockType];
  }
}
