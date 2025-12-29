import { cosineSimilarity } from '@/lib/embeddings/openai-embedding'

describe('OpenAI Embedding Service', () => {
  const hasOpenAIKey = !!process.env.OPENAI_API_KEY

  // Skip tests if OPENAI_API_KEY is not set
  const describeOrSkip = hasOpenAIKey ? describe : describe.skip

  describeOrSkip('with OpenAI API key', () => {
    let generateEmbedding: any

    beforeAll(async () => {
      const module = await import('@/lib/embeddings/openai-embedding')
      generateEmbedding = module.generateEmbedding
    })

    it('[정상] 텍스트를 1536차원 벡터로 변환', async () => {
      const result = await generateEmbedding('안녕하세요')

      expect(result.embedding).toBeDefined()
      expect(result.embedding.length).toBe(1536)
      expect(result.model).toBe('text-embedding-3-small')
    }, 30000)

    it('[정상] 유사한 텍스트는 높은 코사인 유사도를 가짐', async () => {
      const result1 = await generateEmbedding('고양이는 귀엽다')
      const result2 = await generateEmbedding('고양이는 사랑스럽다')

      const similarity = cosineSimilarity(result1.embedding, result2.embedding)

      expect(similarity).toBeGreaterThan(0.8)
    }, 30000)

    it('[에러] 빈 문자열 입력 시 에러', async () => {
      await expect(generateEmbedding('')).rejects.toThrow()
    })
  })

  describe('cosineSimilarity function', () => {
    it('[정상] 동일한 벡터는 유사도 1.0', () => {
      const vec = [1, 2, 3, 4, 5]
      const similarity = cosineSimilarity(vec, vec)
      expect(similarity).toBeCloseTo(1.0)
    })

    it('[정상] 반대 방향 벡터는 유사도 -1.0', () => {
      const vec1 = [1, 2, 3]
      const vec2 = [-1, -2, -3]
      const similarity = cosineSimilarity(vec1, vec2)
      expect(similarity).toBeCloseTo(-1.0)
    })

    it('[정상] 직교 벡터는 유사도 0.0', () => {
      const vec1 = [1, 0, 0]
      const vec2 = [0, 1, 0]
      const similarity = cosineSimilarity(vec1, vec2)
      expect(similarity).toBeCloseTo(0.0)
    })
  })
})
