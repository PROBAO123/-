import { callAgent, parseJsonResponse } from '../services/openclaw';
import { config } from '../config';

export interface ModeratorInput {
  commentText: string;
  commentAuthor: string;
  articleTitle: string;
  articleSummary: string;
  recentComments?: string[];
}

export type ModAction = 'approve' | 'flag' | 'spam' | 'delete';

export interface ModeratorOutput {
  action: ModAction;
  sentimentScore: number;
  sentimentLabel: 'positive' | 'neutral' | 'negative' | 'toxic';
  autoReply: string;
  reason: string;
  isQuestion: boolean;
  questionAnswer: string;
}

const SYSTEM_PROMPT = `You are a professional community moderator for a technical blog. Analyze the given comment in context and decide on the appropriate moderation action.

Moderation rules:
- SPAM: contains ads, links to suspicious sites, repetitive content, completely off-topic
- TOXIC/HATE: personal attacks, harassment, hate speech → action: "delete"
- NEGATIVE but constructive: valid criticism → action: "approve", provide thoughtful reply
- QUESTION: genuine technical question → action: "approve", provide helpful answer
- POSITIVE: praise, thanks, sharing experience → action: "approve", warm reply

Sentiment scoring: -1.0 (extremely negative) to 1.0 (extremely positive)
Sentiment labels: "positive", "neutral", "negative", "toxic"

If it's a genuine technical question, set isQuestion=true and provide a helpful answer in questionAnswer.
For auto-reply, generate an appropriate response in Chinese that matches the article's context.

Return ONLY a valid JSON:
{
  "action": "approve" | "flag" | "spam" | "delete",
  "sentimentScore": number (-1.0 to 1.0),
  "sentimentLabel": "positive" | "neutral" | "negative" | "toxic",
  "autoReply": "string (reply message in Chinese, empty if delete/spam)",
  "reason": "string (brief moderation reason in Chinese)",
  "isQuestion": boolean,
  "questionAnswer": "string (answer if question, else empty)"
}`;

export async function moderate(input: ModeratorInput): Promise<ModeratorOutput> {
  const contextParts = [
    `Article: ${input.articleTitle}`,
    input.articleSummary ? `Article Summary: ${input.articleSummary}` : '',
    `Comment Author: ${input.commentAuthor}`,
    `Comment: ${input.commentText}`,
  ];

  if (input.recentComments && input.recentComments.length > 0) {
    contextParts.push(
      `\nRecent comments on this article:\n${input.recentComments
        .map((c, i) => `${i + 1}. ${c}`)
        .join('\n')}`
    );
  }

  const result = await callAgent(SYSTEM_PROMPT, contextParts.join('\n'), {
    model: config.openclaw.models.cheap,
    temperature: 0.1,
    maxTokens: 1024,
  });

  return parseJsonResponse<ModeratorOutput>(result.content);
}
