import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error('GEMINI_API_KEY is not configured. Check Settings > Secrets.');
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface CompactChapterRef {
  bookId: string;
  courseCode: string;
  chapterId: string;
  title: string;
  summary: string;
  tags: string[];
}

export interface AnalyzeNoteInput {
  title: string;
  content: string;
  preferredCourse?: string;
  existingChapters: CompactChapterRef[];
}

export async function analyzeAndCategorizeNote(input: AnalyzeNoteInput) {
  const ai = getGeminiClient();

  const catalogText = input.existingChapters
    .map(
      (c) =>
        `- chapterId: "${c.chapterId}" | course: ${c.courseCode} | title: "${c.title}" | tags: [${c.tags.join(', ')}]`
    )
    .join('\n');

  const prompt = `You are the investigative knowledge organizer inside Saga Anderson's Mind Place.
Analyze the user's study note (which may be in Persian, English, or mixed technical terms) and return structured JSON:
1. Normalize courseCode (e.g. CCNA, MTCNA [note: "mtcan" = MTCNA / MikroTik], MCSA, LINUX+, or a short uppercase domain code if new).
2. Suggest a concise category label, a 1-2 sentence summary (matching the primary language of the note), up to 6 lowercase technical concept tags, up to 4 relevant CLI commands, a Case Board pin type ("clue" | "key_insight" | "question" | "cross_link"), and card style ("polaroid" | "index_card" | "sticky_note").
3. Discover up to 4 meaningful conceptual links to existing chapters (especially across DIFFERENT courses like CCNA <-> MTCNA <-> MCSA <-> LINUX+).

Preferred course hint: ${input.preferredCourse || 'Auto-detect'}
Note Title: ${input.title}
Note Content:
${input.content}

Existing Knowledge Vault Chapters:
${catalogText || '(none)'}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          courseCode: { type: Type.STRING },
          category: { type: Type.STRING },
          summary: { type: Type.STRING },
          tags: { type: Type.ARRAY, items: { type: Type.STRING } },
          commands: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedPinType: { type: Type.STRING },
          suggestedCardStyle: { type: Type.STRING },
          crossLinks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                targetChapterId: { type: Type.STRING },
                reason: { type: Type.STRING },
                strength: { type: Type.NUMBER },
              },
              required: ['targetChapterId', 'reason', 'strength'],
            },
          },
        },
        required: [
          'courseCode',
          'category',
          'summary',
          'tags',
          'commands',
          'suggestedPinType',
          'suggestedCardStyle',
          'crossLinks',
        ],
      },
    },
  });

  const text = (response.text ?? '{}').trim();
  return JSON.parse(text);
}

export interface SemanticQueryInput {
  query: string;
  chapters: CompactChapterRef[];
}

export async function semanticVaultQuery(input: SemanticQueryInput) {
  const ai = getGeminiClient();

  const catalogText = input.chapters
    .map(
      (c) =>
        `- chapterId: "${c.chapterId}" | course: ${c.courseCode} | title: "${c.title}" | summary: "${c.summary}" | tags: [${c.tags.join(', ')}]`
    )
    .join('\n');

  const prompt = `You are the Mind Place visual retrieval engine. The user is searching their multi-course IT & Systems Mind Place (CCNA, MTCNA/mtcan, MCSA, CompTIA Linux+, etc.).
Given the user query (Persian or English) and the vault catalog below:
1. Return a concise, clear synthesis answer explaining how the matching notes connect across courses (respond in the same language as the query).
2. Return up to 5 ranked matching chapterIds.
3. Suggest up to 3 cross-course thread connections relevant to this query.

User Query: ${input.query}

Vault Catalog:
${catalogText}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          answer: { type: Type.STRING },
          matchedChapterIds: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedConnections: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sourceChapterId: { type: Type.STRING },
                targetChapterId: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: ['sourceChapterId', 'targetChapterId', 'reason'],
            },
          },
        },
        required: ['answer', 'matchedChapterIds', 'suggestedConnections'],
      },
    },
  });

  const text = (response.text ?? '{}').trim();
  return JSON.parse(text);
}

export async function discoverAiCourseBridges(chapters: CompactChapterRef[]) {
  const ai = getGeminiClient();

  const catalogText = chapters
    .map(
      (c) =>
        `- chapterId: "${c.chapterId}" | course: ${c.courseCode} | title: "${c.title}" | summary: "${c.summary}" | tags: [${c.tags.join(', ')}]`
    )
    .join('\n');

  const prompt = `Analyze these study chapters across multiple technical courses (CCNA, MTCNA, MCSA, LINUX+, etc.).
Find the strongest conceptual bridges BETWEEN DIFFERENT COURSES (never link a course to itself) and explain briefly why they connect in production infrastructure.
Return up to 8 bridges.

Chapters:
${catalogText}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          bridges: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sourceChapterId: { type: Type.STRING },
                targetChapterId: { type: Type.STRING },
                reason: { type: Type.STRING },
                strength: { type: Type.NUMBER },
              },
              required: ['sourceChapterId', 'targetChapterId', 'reason', 'strength'],
            },
          },
        },
        required: ['bridges'],
      },
    },
  });

  const text = (response.text ?? '{}').trim();
  return JSON.parse(text);
}

export async function classifyCabinetRecord(input: {
  title: string;
  content: string;
  preferredCourse?: string;
}) {
  const ai = getGeminiClient();
  const prompt = `You are the Filing Cabinet Archivist in Alan Wake 2: Mind Place.
Classify this operational/classified study record into the proper Filing Cabinet drawer:
- drawer: one of "credentials" | "topologies" | "configs" | "classified"
- classification: one of "OPERATIONAL" | "CONFIDENTIAL" | "RESTRICTED" | "TOP SECRET"
- secretMode: boolean (true if it contains passwords, keys, fingerprints, tokens, or secrets)
- courseCode: normalized course code (CCNA, MTCNA, MCSA, LINUX+, or short uppercase code)
- tags: up to 5 lowercase technical tags

Preferred course: ${input.preferredCourse || 'Auto-detect'}
Title: ${input.title}
Content:
${input.content}`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          drawer: { type: Type.STRING },
          classification: { type: Type.STRING },
          secretMode: { type: Type.BOOLEAN },
          courseCode: { type: Type.STRING },
          tags: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ['drawer', 'classification', 'secretMode', 'courseCode', 'tags'],
      },
    },
  });

  const text = (response.text ?? '{}').trim();
  return JSON.parse(text);
}
