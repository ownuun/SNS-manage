import { createContentPrompt, PlatformConfig } from '@/lib/ai/prompt-templates'

describe('LangChain Prompt Templates', () => {
  const mockBrainReferences = [
    { content: 'AI는 인간의 창의성을 확장하는 도구입니다.', similarity: 0.95 },
    { content: '좋은 글은 독자의 공감을 이끌어냅니다.', similarity: 0.92 },
    { content: 'SNS 마케팅의 핵심은 진정성입니다.', similarity: 0.90 },
  ]

  const mockHandReferences = [
    { content: '안녕하세요! 오늘도 좋은 하루 보내세요~', similarity: 0.94 },
    { content: '여러분, 이거 정말 대박이에요! 꼭 보세요!', similarity: 0.91 },
    { content: '제 생각엔 말이죠, 이게 핵심이라고 봅니다.', similarity: 0.88 },
  ]

  const mockTopic = 'AI 기술이 콘텐츠 제작에 미치는 영향'

  describe('Instagram 프롬프트 생성', () => {
    it('[정상] Instagram 프롬프트가 올바르게 생성됨', async () => {
      const prompt = await createContentPrompt(
        'instagram',
        mockBrainReferences,
        mockHandReferences,
        mockTopic
      )

      expect(prompt).toContain('instagram')
      expect(prompt).toContain('2200')
      expect(prompt).toContain('해시태그')
      expect(prompt).toContain(mockTopic)
    })
  })

  describe('Twitter 프롬프트 생성', () => {
    it('[정상] Twitter 프롬프트가 올바르게 생성됨', async () => {
      const prompt = await createContentPrompt(
        'twitter',
        mockBrainReferences,
        mockHandReferences,
        mockTopic
      )

      expect(prompt).toContain('twitter')
      expect(prompt).toContain('280')
      expect(prompt).toContain('해시태그')
      expect(prompt).toContain(mockTopic)
    })
  })

  describe('Blog 프롬프트 생성', () => {
    it('[정상] Blog 프롬프트가 올바르게 생성됨', async () => {
      const prompt = await createContentPrompt(
        'blog',
        mockBrainReferences,
        mockHandReferences,
        mockTopic
      )

      expect(prompt).toContain('blog')
      expect(prompt).toContain('제한 없음')
      expect(prompt).toContain(mockTopic)
    })
  })

  describe('뇌 레퍼런스 포함 확인', () => {
    it('[정상] 뇌 레퍼런스 3개가 모두 포함됨', async () => {
      const prompt = await createContentPrompt(
        'instagram',
        mockBrainReferences,
        mockHandReferences,
        mockTopic
      )

      mockBrainReferences.forEach((ref) => {
        expect(prompt).toContain(ref.content)
      })
    })
  })

  describe('손 레퍼런스 포함 확인', () => {
    it('[정상] 손 레퍼런스 3개가 모두 포함됨', async () => {
      const prompt = await createContentPrompt(
        'instagram',
        mockBrainReferences,
        mockHandReferences,
        mockTopic
      )

      mockHandReferences.forEach((ref) => {
        expect(prompt).toContain(ref.content)
      })
    })
  })

  describe('플랫폼별 글자 수 제한 정확성', () => {
    it('[정상] 모든 플랫폼의 글자 수 제한이 정확함', async () => {
      const platforms: Array<{
        name: PlatformConfig
        charLimit: string
        hasHashtag: boolean
      }> = [
        { name: 'instagram', charLimit: '2200', hasHashtag: true },
        { name: 'twitter', charLimit: '280', hasHashtag: true },
        { name: 'blog', charLimit: '제한 없음', hasHashtag: false },
        { name: 'linkedin', charLimit: '3000', hasHashtag: true },
        { name: 'brunch', charLimit: '제한 없음', hasHashtag: false },
        { name: 'medium', charLimit: '제한 없음', hasHashtag: false },
        { name: 'reddit', charLimit: '40000', hasHashtag: false },
      ]

      for (const platform of platforms) {
        const prompt = await createContentPrompt(
          platform.name,
          mockBrainReferences,
          mockHandReferences,
          mockTopic
        )

        expect(prompt).toContain(platform.charLimit)
        if (platform.hasHashtag) {
          expect(prompt).toContain('해시태그')
        }
      }
    })
  })
})
