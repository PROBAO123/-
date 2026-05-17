import { callAgent, parseJsonResponse } from '../services/openclaw';
import { config } from '../config';

export interface SeoMarketingInput {
  title: string;
  summary: string;
  tags: string[];
  categories: string[];
  authorName?: string;
  blogName?: string;
}

export interface PlatformCopy {
  platform: string;
  content: string;
  characterCount: number;
  hashtags: string[];
  bestPublishTime: string;
}

export interface SeoMarketingOutput {
  platforms: PlatformCopy[];
  overallStrategy: string;
}

const SYSTEM_PROMPT = `You are an expert SEO & content marketing strategist. Given an article's metadata, generate multi-platform promotional copy optimized for each platform's audience and algorithm.

Platforms to cover:
1. "微博" (Weibo) - under 140 chars, engaging, with trending hashtags
2. "小红书" (Xiaohongshu/RED) - friendly tone, under 500 chars, emoji-rich, lifestyle angle
3. "知乎" (Zhihu) - professional/academic tone, thought-provoking question hook
4. "Twitter/X" - English or bilingual, under 280 chars, punchy
5. "LinkedIn" - professional English, 500-1000 chars, industry insight angle

Return ONLY a valid JSON object:
{
  "platforms": [
    {
      "platform": "string",
      "content": "string",
      "characterCount": number,
      "hashtags": string[],
      "bestPublishTime": "string"
    }
  ],
  "overallStrategy": "string (Chinese, 100-200 chars, overall distribution strategy advice)"
}`;

export async function generateMarketingCopy(
  input: SeoMarketingInput
): Promise<SeoMarketingOutput> {
  const userMessage = [
    `Article Title: ${input.title}`,
    `Summary: ${input.summary}`,
    `Tags: ${input.tags.join(', ')}`,
    `Categories: ${input.categories.join(', ')}`,
    input.authorName ? `Author: ${input.authorName}` : '',
    input.blogName ? `Blog: ${input.blogName}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const result = await callAgent(SYSTEM_PROMPT, userMessage, {
    model: config.openclaw.models.fast,
    temperature: 0.7,
    maxTokens: 2048,
  });

  return parseJsonResponse<SeoMarketingOutput>(result.content);
}
