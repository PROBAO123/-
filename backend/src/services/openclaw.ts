import OpenAI from 'openai';
import { config } from '../config';

const openai = new OpenAI({
  baseURL: config.openclaw.baseUrl,
  apiKey: config.openclaw.token,
});

interface AgentCallOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AgentCallResult {
  content: string;
  tokensUsed: number;
  costEstimate: number;
  durationMs: number;
}

const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'deepseek/deepseek-v4-pro': { input: 1.74, output: 3.48 },
  'deepseek/deepseek-v4-flash': { input: 0.14, output: 0.28 },
  'zai/glm-4.7-flashx': { input: 0.06, output: 0.4 },
  'zai/glm-4.7-flash': { input: 0.07, output: 0.4 },
  'zai/glm-5.1': { input: 1.2, output: 4 },
};

export function estimateCost(
  model: string,
  inputTokens: number,
  outputTokens: number
): number {
  const price = MODEL_PRICING[model];
  if (!price) return 0;
  return (inputTokens * price.input + outputTokens * price.output) / 1_000_000;
}

export async function callAgent(
  systemPrompt: string,
  userMessage: string,
  options: AgentCallOptions = {}
): Promise<AgentCallResult> {
  const model = options.model || config.openclaw.models.powerful;
  const startTime = Date.now();

  const response = await openai.chat.completions.create({
    model,
    temperature: options.temperature ?? 0.3,
    max_tokens: options.maxTokens ?? 2048,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
  });

  const durationMs = Date.now() - startTime;
  const content = response.choices[0]?.message?.content || '';
  const usage = response.usage;
  const tokensUsed = (usage?.prompt_tokens || 0) + (usage?.completion_tokens || 0);
  const costEstimate = estimateCost(
    model,
    usage?.prompt_tokens || 0,
    usage?.completion_tokens || 0
  );

  return { content, tokensUsed, costEstimate, durationMs };
}

export function parseJsonResponse<T>(raw: string): T {
  let cleaned = raw.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.slice(0, -3);
  }
  cleaned = cleaned.trim();
  return JSON.parse(cleaned) as T;
}
