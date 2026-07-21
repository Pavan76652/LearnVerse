import type { ContentBlockType, ContentBlockPayloadMap } from '@learnverse/content-engine';
import { validateBlockPayload, normalizeBlockType } from '@learnverse/content-engine';
import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';

function toJson<T>(value: T): Prisma.InputJsonValue {
  return value as unknown as Prisma.InputJsonValue;
}

type BlockWithPayload = Prisma.LessonContentBlockGetPayload<{
  include: {
    headingBlock: true;
    paragraphBlock: true;
    calloutBlock: true;
    tipBlock: true;
    warningBlock: true;
    formulaBlock: true;
    codeBlockContent: true;
    codePlaygroundBlock: true;
    imageBlock: true;
    videoBlock: true;
    audioBlock: true;
    animationBlock: true;
    flowchartBlock: true;
    mindMapBlock: true;
    timelineBlock: true;
    interactiveDiagramBlock: true;
    tableBlock: true;
    quizBlock: true;
    assignmentBlock: true;
    flashcardsBlock: true;
    cheatSheetBlock: true;
    interviewQuestionsBlock: true;
    miniProjectBlock: true;
    capstoneProjectBlock: true;
    aiTutorBlockContent: true;
    downloadResourcesBlock: true;
    externalLinksBlock: true;
    learningObjectivesBlock: true;
    prerequisitesBlock: true;
    summaryBlock: true;
  };
}>;

const BLOCK_INCLUDE = {
  headingBlock: true,
  paragraphBlock: true,
  calloutBlock: true,
  tipBlock: true,
  warningBlock: true,
  formulaBlock: true,
  codeBlockContent: true,
  codePlaygroundBlock: true,
  imageBlock: true,
  videoBlock: true,
  audioBlock: true,
  animationBlock: true,
  flowchartBlock: true,
  mindMapBlock: true,
  timelineBlock: true,
  interactiveDiagramBlock: true,
  tableBlock: true,
  quizBlock: true,
  assignmentBlock: true,
  flashcardsBlock: true,
  cheatSheetBlock: true,
  interviewQuestionsBlock: true,
  miniProjectBlock: true,
  capstoneProjectBlock: true,
  aiTutorBlockContent: true,
  downloadResourcesBlock: true,
  externalLinksBlock: true,
  learningObjectivesBlock: true,
  prerequisitesBlock: true,
  summaryBlock: true,
} as const;

export function extractPayloadFromBlock(block: BlockWithPayload): ContentBlockPayloadMap[ContentBlockType] {
  const type = normalizeBlockType(block.type) as ContentBlockType;

  switch (type) {
    case 'heading':
      return {
        level: (block.headingBlock?.level ?? 2) as 1 | 2 | 3 | 4 | 5 | 6,
        text: block.headingBlock?.text ?? block.title ?? '',
        anchor: block.headingBlock?.anchor ?? null,
      };
    case 'paragraph':
      return { markdown: block.paragraphBlock?.markdown ?? block.content ?? '' };
    case 'callout':
      return {
        variant: (block.calloutBlock?.variant ?? 'info') as 'info' | 'success' | 'warning' | 'danger' | 'neutral',
        title: block.calloutBlock?.title ?? null,
        markdown: block.calloutBlock?.markdown ?? block.content ?? '',
      };
    case 'tip':
      return { title: block.tipBlock?.title ?? null, markdown: block.tipBlock?.markdown ?? block.content ?? '' };
    case 'warning':
      return { title: block.warningBlock?.title ?? null, markdown: block.warningBlock?.markdown ?? block.content ?? '' };
    case 'formula':
      return {
        latex: block.formulaBlock?.latex ?? block.content ?? '',
        displayMode: block.formulaBlock?.displayMode ?? true,
        caption: block.formulaBlock?.caption ?? null,
      };
    case 'code_block':
      return {
        language: block.codeBlockContent?.language ?? 'javascript',
        code: block.codeBlockContent?.code ?? block.content ?? '',
        filename: block.codeBlockContent?.filename ?? null,
        showLineNumbers: block.codeBlockContent?.showLineNumbers ?? true,
      };
    case 'code_playground':
      return {
        language: (block.codePlaygroundBlock?.language ?? 'javascript') as 'python' | 'javascript',
        starterCode: block.codePlaygroundBlock?.starterCode ?? block.content ?? '',
        solutionCode: block.codePlaygroundBlock?.solutionCode ?? null,
        instructions: block.codePlaygroundBlock?.instructions ?? null,
        readOnly: block.codePlaygroundBlock?.readOnly ?? false,
      };
    case 'image':
      return {
        url: block.imageBlock?.url ?? block.assetUrl ?? '',
        alt: block.imageBlock?.alt ?? block.content ?? '',
        caption: block.imageBlock?.caption ?? null,
        width: block.imageBlock?.width ?? null,
        height: block.imageBlock?.height ?? null,
      };
    case 'video':
      return {
        url: block.videoBlock?.url ?? block.assetUrl ?? '',
        title: block.videoBlock?.title ?? block.title,
        posterUrl: block.videoBlock?.posterUrl ?? null,
        captionsUrl: block.videoBlock?.captionsUrl ?? null,
      };
    case 'audio':
      return {
        url: block.audioBlock?.url ?? block.assetUrl ?? '',
        title: block.audioBlock?.title ?? block.title,
        transcript: block.audioBlock?.transcript ?? block.content,
      };
    case 'animation':
      return {
        markdown: block.animationBlock?.markdown ?? block.content,
        assetUrl: block.animationBlock?.assetUrl ?? block.assetUrl,
        autoplay: block.animationBlock?.autoplay ?? false,
      };
    case 'flowchart':
      return {
        mermaid: block.flowchartBlock?.mermaid ?? block.content ?? '',
        title: block.flowchartBlock?.title ?? block.title,
      };
    case 'mind_map':
      return {
        mermaid: block.mindMapBlock?.mermaid ?? block.content ?? '',
        title: block.mindMapBlock?.title ?? block.title,
      };
    case 'timeline':
      return {
        title: block.timelineBlock?.title ?? block.title,
        events: (block.timelineBlock?.eventsJson as unknown as ContentBlockPayloadMap['timeline']['events']) ?? [],
      };
    case 'interactive_diagram':
      return {
        kind: block.interactiveDiagramBlock?.kind ?? null,
        data: (block.interactiveDiagramBlock?.dataJson as Record<string, unknown>) ?? null,
        title: block.interactiveDiagramBlock?.title ?? block.title,
        description: block.interactiveDiagramBlock?.description ?? null,
        mermaid: block.interactiveDiagramBlock?.mermaid ?? null,
      };
    case 'table':
      return {
        title: block.tableBlock?.title ?? block.title,
        columns: (block.tableBlock?.columnsJson as unknown as ContentBlockPayloadMap['table']['columns']) ?? [],
        rows: (block.tableBlock?.rowsJson as unknown as ContentBlockPayloadMap['table']['rows']) ?? [],
        caption: block.tableBlock?.caption ?? null,
      };
    case 'quiz':
      return {
        title: block.quizBlock?.title ?? block.title ?? 'Quiz',
        passingScore: block.quizBlock?.passingScore ?? 70,
        xpReward: block.quizBlock?.xpReward ?? 100,
        shuffleQuestions: block.quizBlock?.shuffleQuestions ?? false,
        questions: (block.quizBlock?.questionsJson as unknown as ContentBlockPayloadMap['quiz']['questions']) ?? [],
      };
    case 'assignment':
      return {
        title: block.assignmentBlock?.title ?? block.title ?? 'Assignment',
        instructions: block.assignmentBlock?.instructions ?? block.content ?? '',
        maxScore: block.assignmentBlock?.maxScore ?? 100,
        dueInDays: block.assignmentBlock?.dueInDays ?? null,
      };
    case 'flashcards':
      return {
        title: block.flashcardsBlock?.title ?? block.title ?? 'Flashcards',
        cards: (block.flashcardsBlock?.cardsJson as unknown as ContentBlockPayloadMap['flashcards']['cards']) ?? [],
      };
    case 'cheat_sheet':
      return {
        title: block.cheatSheetBlock?.title ?? block.title,
        markdown: block.cheatSheetBlock?.markdown ?? block.content ?? '',
      };
    case 'interview_questions':
      return {
        title: block.interviewQuestionsBlock?.title ?? block.title,
        questions: (block.interviewQuestionsBlock?.questionsJson as unknown as ContentBlockPayloadMap['interview_questions']['questions']) ?? [],
      };
    case 'mini_project':
      return {
        title: block.miniProjectBlock?.title ?? block.title ?? 'Mini Project',
        brief: block.miniProjectBlock?.brief ?? block.content ?? '',
        rubric: block.miniProjectBlock?.rubric ?? null,
        maxScore: block.miniProjectBlock?.maxScore ?? 100,
      };
    case 'capstone_project':
      return {
        title: block.capstoneProjectBlock?.title ?? block.title ?? 'Capstone Project',
        brief: block.capstoneProjectBlock?.brief ?? block.content ?? '',
        rubric: block.capstoneProjectBlock?.rubric ?? null,
        maxScore: block.capstoneProjectBlock?.maxScore ?? 100,
      };
    case 'ai_tutor':
      return {
        title: block.aiTutorBlockContent?.title ?? block.title,
        prompt: block.aiTutorBlockContent?.prompt ?? null,
        context: block.aiTutorBlockContent?.context ?? block.content,
        suggestedPrompts: (block.aiTutorBlockContent?.suggestedPromptsJson as string[]) ?? [],
      };
    case 'download_resources':
      return {
        title: block.downloadResourcesBlock?.title ?? block.title,
        resources: (block.downloadResourcesBlock?.resourcesJson as unknown as ContentBlockPayloadMap['download_resources']['resources']) ?? [],
      };
    case 'external_links':
      return {
        title: block.externalLinksBlock?.title ?? block.title,
        links: (block.externalLinksBlock?.linksJson as unknown as ContentBlockPayloadMap['external_links']['links']) ?? [],
      };
    case 'learning_objectives':
      return {
        title: block.learningObjectivesBlock?.title ?? block.title,
        objectives: block.learningObjectivesBlock?.objectives ?? [],
      };
    case 'prerequisites':
      return {
        title: block.prerequisitesBlock?.title ?? block.title,
        items: block.prerequisitesBlock?.items ?? [],
      };
    case 'summary':
      return {
        title: block.summaryBlock?.title ?? block.title,
        markdown: block.summaryBlock?.markdown ?? block.content ?? '',
      };
    default:
      return (block.contentJson ?? {}) as ContentBlockPayloadMap[ContentBlockType];
  }
}

function payloadCreateData<T extends ContentBlockType>(
  type: T,
  contentBlockId: string,
  payload: ContentBlockPayloadMap[T],
): Prisma.PrismaPromise<unknown> | null {
  switch (type) {
    case 'heading': {
      const p = payload as ContentBlockPayloadMap['heading'];
      return prisma.headingBlock.create({ data: { contentBlockId, level: p.level, text: p.text, anchor: p.anchor } });
    }
    case 'paragraph': {
      const p = payload as ContentBlockPayloadMap['paragraph'];
      return prisma.paragraphBlock.create({ data: { contentBlockId, markdown: p.markdown } });
    }
    case 'callout': {
      const p = payload as ContentBlockPayloadMap['callout'];
      return prisma.calloutBlock.create({ data: { contentBlockId, variant: p.variant, title: p.title, markdown: p.markdown } });
    }
    case 'tip': {
      const p = payload as ContentBlockPayloadMap['tip'];
      return prisma.tipBlock.create({ data: { contentBlockId, title: p.title, markdown: p.markdown } });
    }
    case 'warning': {
      const p = payload as ContentBlockPayloadMap['warning'];
      return prisma.warningBlock.create({ data: { contentBlockId, title: p.title, markdown: p.markdown } });
    }
    case 'formula': {
      const p = payload as ContentBlockPayloadMap['formula'];
      return prisma.formulaBlock.create({ data: { contentBlockId, latex: p.latex, displayMode: p.displayMode ?? true, caption: p.caption } });
    }
    case 'code_block': {
      const p = payload as ContentBlockPayloadMap['code_block'];
      return prisma.codeBlockContent.create({ data: { contentBlockId, language: p.language, code: p.code, filename: p.filename, showLineNumbers: p.showLineNumbers ?? true } });
    }
    case 'code_playground': {
      const p = payload as ContentBlockPayloadMap['code_playground'];
      return prisma.codePlaygroundBlock.create({ data: { contentBlockId, language: p.language, starterCode: p.starterCode, solutionCode: p.solutionCode, instructions: p.instructions, readOnly: p.readOnly ?? false } });
    }
    case 'image': {
      const p = payload as ContentBlockPayloadMap['image'];
      return prisma.imageBlock.create({ data: { contentBlockId, url: p.url, alt: p.alt, caption: p.caption, width: p.width, height: p.height } });
    }
    case 'video': {
      const p = payload as ContentBlockPayloadMap['video'];
      return prisma.videoBlock.create({ data: { contentBlockId, url: p.url, title: p.title, posterUrl: p.posterUrl, captionsUrl: p.captionsUrl } });
    }
    case 'audio': {
      const p = payload as ContentBlockPayloadMap['audio'];
      return prisma.audioBlock.create({ data: { contentBlockId, url: p.url, title: p.title, transcript: p.transcript } });
    }
    case 'animation': {
      const p = payload as ContentBlockPayloadMap['animation'];
      return prisma.animationBlock.create({ data: { contentBlockId, markdown: p.markdown, assetUrl: p.assetUrl, autoplay: p.autoplay ?? false } });
    }
    case 'flowchart': {
      const p = payload as ContentBlockPayloadMap['flowchart'];
      return prisma.flowchartBlock.create({ data: { contentBlockId, mermaid: p.mermaid, title: p.title } });
    }
    case 'mind_map': {
      const p = payload as ContentBlockPayloadMap['mind_map'];
      return prisma.mindMapBlock.create({ data: { contentBlockId, mermaid: p.mermaid, title: p.title } });
    }
    case 'timeline': {
      const p = payload as ContentBlockPayloadMap['timeline'];
      return prisma.timelineBlock.create({ data: { contentBlockId, title: p.title, eventsJson: toJson(p.events) } });
    }
    case 'interactive_diagram': {
      const p = payload as ContentBlockPayloadMap['interactive_diagram'];
      return prisma.interactiveDiagramBlock.create({ data: { contentBlockId, kind: p.kind, dataJson: p.data ? toJson(p.data) : undefined, title: p.title, description: p.description, mermaid: p.mermaid } });
    }
    case 'table': {
      const p = payload as ContentBlockPayloadMap['table'];
      return prisma.tableBlock.create({ data: { contentBlockId, title: p.title, columnsJson: toJson(p.columns), rowsJson: toJson(p.rows), caption: p.caption } });
    }
    case 'quiz': {
      const p = payload as ContentBlockPayloadMap['quiz'];
      return prisma.quizBlock.create({
        data: {
          contentBlockId,
          title: p.title,
          passingScore: p.passingScore ?? 70,
          xpReward: p.xpReward ?? 100,
          shuffleQuestions: p.shuffleQuestions ?? false,
          questionsJson: toJson(p.questions),
        },
      });
    }
    case 'assignment': {
      const p = payload as ContentBlockPayloadMap['assignment'];
      return prisma.assignmentBlock.create({ data: { contentBlockId, title: p.title, instructions: p.instructions, maxScore: p.maxScore ?? 100, dueInDays: p.dueInDays } });
    }
    case 'flashcards': {
      const p = payload as ContentBlockPayloadMap['flashcards'];
      return prisma.flashcardsBlock.create({ data: { contentBlockId, title: p.title, cardsJson: toJson(p.cards) } });
    }
    case 'cheat_sheet': {
      const p = payload as ContentBlockPayloadMap['cheat_sheet'];
      return prisma.cheatSheetBlock.create({ data: { contentBlockId, title: p.title, markdown: p.markdown } });
    }
    case 'interview_questions': {
      const p = payload as ContentBlockPayloadMap['interview_questions'];
      return prisma.interviewQuestionsBlock.create({ data: { contentBlockId, title: p.title, questionsJson: toJson(p.questions) } });
    }
    case 'mini_project': {
      const p = payload as ContentBlockPayloadMap['mini_project'];
      return prisma.miniProjectBlock.create({ data: { contentBlockId, title: p.title, brief: p.brief, rubric: p.rubric, maxScore: p.maxScore ?? 100 } });
    }
    case 'capstone_project': {
      const p = payload as ContentBlockPayloadMap['capstone_project'];
      return prisma.capstoneProjectBlock.create({ data: { contentBlockId, title: p.title, brief: p.brief, rubric: p.rubric, maxScore: p.maxScore ?? 100 } });
    }
    case 'ai_tutor': {
      const p = payload as ContentBlockPayloadMap['ai_tutor'];
      return prisma.aiTutorBlock.create({ data: { contentBlockId, title: p.title, prompt: p.prompt, context: p.context, suggestedPromptsJson: toJson(p.suggestedPrompts ?? []) } });
    }
    case 'download_resources': {
      const p = payload as ContentBlockPayloadMap['download_resources'];
      return prisma.downloadResourcesBlock.create({ data: { contentBlockId, title: p.title, resourcesJson: toJson(p.resources) } });
    }
    case 'external_links': {
      const p = payload as ContentBlockPayloadMap['external_links'];
      return prisma.externalLinksBlock.create({ data: { contentBlockId, title: p.title, linksJson: toJson(p.links) } });
    }
    case 'learning_objectives': {
      const p = payload as ContentBlockPayloadMap['learning_objectives'];
      return prisma.learningObjectivesBlock.create({ data: { contentBlockId, title: p.title, objectives: p.objectives } });
    }
    case 'prerequisites': {
      const p = payload as ContentBlockPayloadMap['prerequisites'];
      return prisma.prerequisitesBlock.create({ data: { contentBlockId, title: p.title, items: p.items } });
    }
    case 'summary': {
      const p = payload as ContentBlockPayloadMap['summary'];
      return prisma.summaryBlock.create({ data: { contentBlockId, title: p.title, markdown: p.markdown } });
    }
    default:
      return null;
  }
}

async function deletePayloadForType(type: ContentBlockType, contentBlockId: string) {
  const deletes: Record<ContentBlockType, () => Promise<unknown>> = {
    heading: () => prisma.headingBlock.deleteMany({ where: { contentBlockId } }),
    paragraph: () => prisma.paragraphBlock.deleteMany({ where: { contentBlockId } }),
    callout: () => prisma.calloutBlock.deleteMany({ where: { contentBlockId } }),
    tip: () => prisma.tipBlock.deleteMany({ where: { contentBlockId } }),
    warning: () => prisma.warningBlock.deleteMany({ where: { contentBlockId } }),
    formula: () => prisma.formulaBlock.deleteMany({ where: { contentBlockId } }),
    code_block: () => prisma.codeBlockContent.deleteMany({ where: { contentBlockId } }),
    code_playground: () => prisma.codePlaygroundBlock.deleteMany({ where: { contentBlockId } }),
    image: () => prisma.imageBlock.deleteMany({ where: { contentBlockId } }),
    video: () => prisma.videoBlock.deleteMany({ where: { contentBlockId } }),
    audio: () => prisma.audioBlock.deleteMany({ where: { contentBlockId } }),
    animation: () => prisma.animationBlock.deleteMany({ where: { contentBlockId } }),
    flowchart: () => prisma.flowchartBlock.deleteMany({ where: { contentBlockId } }),
    mind_map: () => prisma.mindMapBlock.deleteMany({ where: { contentBlockId } }),
    timeline: () => prisma.timelineBlock.deleteMany({ where: { contentBlockId } }),
    interactive_diagram: () => prisma.interactiveDiagramBlock.deleteMany({ where: { contentBlockId } }),
    table: () => prisma.tableBlock.deleteMany({ where: { contentBlockId } }),
    quiz: () => prisma.quizBlock.deleteMany({ where: { contentBlockId } }),
    assignment: () => prisma.assignmentBlock.deleteMany({ where: { contentBlockId } }),
    flashcards: () => prisma.flashcardsBlock.deleteMany({ where: { contentBlockId } }),
    cheat_sheet: () => prisma.cheatSheetBlock.deleteMany({ where: { contentBlockId } }),
    interview_questions: () => prisma.interviewQuestionsBlock.deleteMany({ where: { contentBlockId } }),
    mini_project: () => prisma.miniProjectBlock.deleteMany({ where: { contentBlockId } }),
    capstone_project: () => prisma.capstoneProjectBlock.deleteMany({ where: { contentBlockId } }),
    ai_tutor: () => prisma.aiTutorBlock.deleteMany({ where: { contentBlockId } }),
    download_resources: () => prisma.downloadResourcesBlock.deleteMany({ where: { contentBlockId } }),
    external_links: () => prisma.externalLinksBlock.deleteMany({ where: { contentBlockId } }),
    learning_objectives: () => prisma.learningObjectivesBlock.deleteMany({ where: { contentBlockId } }),
    prerequisites: () => prisma.prerequisitesBlock.deleteMany({ where: { contentBlockId } }),
    summary: () => prisma.summaryBlock.deleteMany({ where: { contentBlockId } }),
  };
  await deletes[type]();
}

export async function upsertTypedPayload<T extends ContentBlockType>(
  contentBlockId: string,
  type: T,
  payload: ContentBlockPayloadMap[T],
) {
  validateBlockPayload(type, payload);
  await deletePayloadForType(type, contentBlockId);
  const createOp = payloadCreateData(type, contentBlockId, payload);
  if (createOp) await createOp;
}

export function serializeBlock(block: BlockWithPayload) {
  const type = normalizeBlockType(block.type) as ContentBlockType;
  return {
    id: block.id,
    topicId: block.topicId,
    sectionId: block.sectionId,
    type,
    sortOrder: block.sortOrder,
    status: block.status,
    librarySourceId: block.librarySourceId,
    title: block.title,
    payload: extractPayloadFromBlock(block),
    createdAt: block.createdAt.toISOString(),
    updatedAt: block.updatedAt.toISOString(),
  };
}

export async function getBlockWithPayload(blockId: string) {
  return prisma.lessonContentBlock.findUnique({
    where: { id: blockId },
    include: BLOCK_INCLUDE,
  });
}

export async function getBlocksForTopic(topicId: string) {
  return prisma.lessonContentBlock.findMany({
    where: { topicId },
    orderBy: { sortOrder: 'asc' },
    include: BLOCK_INCLUDE,
  });
}

export { BLOCK_INCLUDE };
