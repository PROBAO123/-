import { callAgent, parseJsonResponse } from '../services/openclaw';
import { config } from '../config';

export interface CategorizerInput {
  title: string;
  content: string;
}

export interface CategorizerOutput {
  tags: string[];
  categories: string[];
  summary: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  readingTimeMinutes: number;
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced';
}

const SYSTEM_PROMPT = `You are a professional content categorizer for a blog CMS. Your task is to deeply analyze the given article and produce structured metadata.

Rules:
1. Extract 3-8 specific, meaningful tags (lowercase, hyphenated if multi-word)
2. Assign 1-3 categories from: "技术", "前端", "后端", "AI/ML", "DevOps", "设计", "产品", "创业", "生活", "教程"
3. Write a concise Chinese summary (80-150 chars)
4. Generate an SEO-optimized title (Chinese, under 40 chars)
5. Write SEO meta description (Chinese, under 160 chars)
6. Extract 5-8 SEO keywords
7. Estimate reading time in minutes (assume 300 chars/min for Chinese)
8. Rate difficulty level

Return ONLY a valid JSON object with these exact keys:
{
  "tags": string[],
  "categories": string[],
  "summary": string,
  "seoTitle": string,
  "seoDescription": string,
  "seoKeywords": string[],
  "readingTimeMinutes": number,
  "difficultyLevel": "beginner" | "intermediate" | "advanced"
}`;

export async function categorize(input: CategorizerInput): Promise<CategorizerOutput> {
  const userMessage = `Title: ${input.title}\n\nContent:\n${input.content.slice(0, 8000)}`;

  const result = await callAgent(SYSTEM_PROMPT, userMessage, {
    model: config.openclaw.models.powerful,
    temperature: 0.2,
    maxTokens: 1024,
  });

  return parseJsonResponse<CategorizerOutput>(result.content);
}
