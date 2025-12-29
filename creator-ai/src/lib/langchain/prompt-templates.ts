import { SimilaritySearchResult } from '@/lib/search/similarity-search'

export interface PlatformConfig {
  name: string
  displayName: string
  charLimit: number | null
  hashtagSupport: boolean
  tone: string
}

export const PLATFORM_CONFIGS: Record<string, PlatformConfig> = {
  instagram: {
    name: 'instagram',
    displayName: 'Instagram',
    charLimit: 2200,
    hashtagSupport: true,
    tone: 'friendly and visual'
  },
  twitter: {
    name: 'twitter',
    displayName: 'Twitter',
    charLimit: 280,
    hashtagSupport: true,
    tone: 'concise and engaging'
  },
  blog: {
    name: 'blog',
    displayName: 'Blog',
    charLimit: null,
    hashtagSupport: false,
    tone: 'detailed and informative'
  },
  facebook: {
    name: 'facebook',
    displayName: 'Facebook',
    charLimit: 63206,
    hashtagSupport: true,
    tone: 'conversational and friendly'
  },
  linkedin: {
    name: 'linkedin',
    displayName: 'LinkedIn',
    charLimit: 3000,
    hashtagSupport: true,
    tone: 'professional and insightful'
  }
}

export interface PromptTemplateParams {
  platform: string
  topic: string
  language: string
  brainReferences: SimilaritySearchResult[]
  handReferences: SimilaritySearchResult[]
}

/**
 * Generate a LangChain prompt template for AI content generation
 * @param params - Prompt template parameters
 * @returns Formatted prompt string for OpenAI GPT-4
 */
export function generatePromptTemplate(params: PromptTemplateParams): string {
  const { platform, topic, language, brainReferences, handReferences } = params
  const config = PLATFORM_CONFIGS[platform] || PLATFORM_CONFIGS.instagram

  // Format brain references
  const brainContext = brainReferences.length > 0
    ? brainReferences
        .map((ref, idx) => `${idx + 1}. ${ref.label}\n   ${ref.content}`)
        .join('\n\n')
    : '(레퍼런스 없음)'

  // Format hand references
  const handContext = handReferences.length > 0
    ? handReferences
        .map((ref, idx) => `${idx + 1}. ${ref.label}\n   ${ref.content}`)
        .join('\n\n')
    : '(레퍼런스 없음)'

  // Language instruction
  const languageInstruction = language === 'ko'
    ? '한국어로 작성하세요.'
    : language === 'en'
    ? 'Write in English.'
    : '한국어와 영어 두 버전 모두 작성하세요.'

  // Character limit instruction
  const charLimitInstruction = config.charLimit
    ? `글자 수는 ${config.charLimit}자 이내로 제한하세요.`
    : '글자 수 제한이 없습니다.'

  // Hashtag instruction
  const hashtagInstruction = config.hashtagSupport
    ? '적절한 해시태그를 포함하세요.'
    : '해시태그는 사용하지 마세요.'

  const prompt = `당신은 ${config.displayName}용 글을 작성하는 AI입니다.

[뇌 레퍼런스 - 지식/내용]
${brainContext}

[손 레퍼런스 - 말투/스타일]
${handContext}

[플랫폼 특성]
- 플랫폼: ${config.displayName}
- 글자 수 제한: ${config.charLimit ? config.charLimit + '자' : '없음'}
- 해시태그 사용: ${config.hashtagSupport ? '가능' : '불가'}
- 톤: ${config.tone}

[글감]
${topic}

[지시사항]
위 레퍼런스의 지식과 말투를 참고하여, ${config.displayName}에 맞는 글을 작성하세요.
${languageInstruction}
${charLimitInstruction}
${hashtagInstruction}

글만 작성하고, 다른 설명이나 주석은 추가하지 마세요.`

  return prompt
}

/**
 * Extract hashtags from generated content
 * @param content - Generated content text
 * @returns Array of hashtags
 */
export function extractHashtags(content: string): string[] {
  const hashtagRegex = /#[\w가-힣]+/g
  const matches = content.match(hashtagRegex)
  return matches ? [...new Set(matches)] : []
}

/**
 * Calculate character count (excluding hashtags for some platforms)
 * @param content - Generated content text
 * @returns Character count
 */
export function calculateCharCount(content: string): number {
  return content.length
}

/**
 * Detect tone from hand references
 * @param handReferences - Hand references
 * @returns Detected tone
 */
export function detectTone(handReferences: SimilaritySearchResult[]): string {
  if (handReferences.length === 0) return 'neutral'

  // Simple tone detection based on content
  const combinedContent = handReferences.map(ref => ref.content).join(' ')

  if (combinedContent.includes('😊') || combinedContent.includes('❤️')) {
    return 'friendly'
  }
  if (combinedContent.includes('전문') || combinedContent.includes('분석')) {
    return 'professional'
  }
  if (combinedContent.includes('!') || combinedContent.includes('?')) {
    return 'engaging'
  }

  return 'neutral'
}
