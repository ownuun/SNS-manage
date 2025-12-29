import { PromptTemplate } from '@langchain/core/prompts'

export type PlatformConfig =
  | 'instagram'
  | 'twitter'
  | 'blog'
  | 'linkedin'
  | 'brunch'
  | 'medium'
  | 'reddit'

export interface Reference {
  content: string
  similarity: number
}

interface PlatformSettings {
  charLimit: string
  hashtagSupport: boolean
}

const PLATFORM_SETTINGS: Record<PlatformConfig, PlatformSettings> = {
  instagram: {
    charLimit: '2200',
    hashtagSupport: true,
  },
  twitter: {
    charLimit: '280',
    hashtagSupport: true,
  },
  blog: {
    charLimit: '제한 없음',
    hashtagSupport: false,
  },
  linkedin: {
    charLimit: '3000',
    hashtagSupport: true,
  },
  brunch: {
    charLimit: '제한 없음',
    hashtagSupport: false,
  },
  medium: {
    charLimit: '제한 없음',
    hashtagSupport: false,
  },
  reddit: {
    charLimit: '40000',
    hashtagSupport: false,
  },
}

const PROMPT_TEMPLATE = `당신은 {platform}용 글을 작성하는 AI입니다.

[뇌 레퍼런스 - 지식/내용]
{brain_references}

[손 레퍼런스 - 말투/스타일]
{hand_references}

[플랫폼 특성]
- 플랫폼: {platform}
- 글자 수 제한: {char_limit}
- 해시태그 사용: {hashtag_support}

[글감]
{user_topic}

위 레퍼런스의 지식과 말투를 참고하여, {platform}에 맞는 글을 작성하세요.`

/**
 * Format references as numbered list
 */
function formatReferences(references: Reference[]): string {
  return references
    .slice(0, 3) // Top 3 only
    .map((ref, idx) => `${idx + 1}. ${ref.content}`)
    .join('\n')
}

/**
 * Create a platform-specific content generation prompt using brain and hand references
 * @param platform - Target platform (instagram, twitter, blog, etc.)
 * @param brainReferences - Knowledge/content references (top 3 used)
 * @param handReferences - Tone/style references (top 3 used)
 * @param userTopic - Content topic/idea
 * @returns Formatted prompt string ready for LLM
 */
export async function createContentPrompt(
  platform: PlatformConfig,
  brainReferences: Reference[],
  handReferences: Reference[],
  userTopic: string
): Promise<string> {
  const settings = PLATFORM_SETTINGS[platform]

  const brainRefText = formatReferences(brainReferences)
  const handRefText = formatReferences(handReferences)
  const hashtagText = settings.hashtagSupport ? '지원' : '미지원'

  const promptTemplate = PromptTemplate.fromTemplate(PROMPT_TEMPLATE)

  return await promptTemplate.format({
    platform,
    brain_references: brainRefText,
    hand_references: handRefText,
    char_limit: settings.charLimit,
    hashtag_support: hashtagText,
    user_topic: userTopic,
  })
}
