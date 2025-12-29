import { generateEmbedding } from '@/lib/embeddings/openai-embedding'

// Mock Prisma singleton
const mockPrismaInstance = {
  profile: {
    findUnique: jest.fn()
  },
  $queryRaw: jest.fn(),
  generatedPost: {
    create: jest.fn()
  }
}

jest.mock('@/lib/prisma', () => ({
  prisma: mockPrismaInstance
}))

// Mock dependencies
jest.mock('@/lib/embeddings/openai-embedding', () => ({
  generateEmbedding: jest.fn()
}))

const mockSupabaseAuth = {
  getUser: jest.fn()
}

const mockSupabaseClient = {
  auth: mockSupabaseAuth
}

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient)
}))

jest.mock('openai', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: jest.fn().mockResolvedValue({
            id: 'chatcmpl-test',
            model: 'gpt-4',
            choices: [
              {
                message: {
                  content: '오늘 카페에서 작업하는 시간이 정말 행복했어요 ☕\n\n#카페 #일상'
                },
                finish_reason: 'stop'
              }
            ],
            usage: {
              prompt_tokens: 100,
              completion_tokens: 50,
              total_tokens: 150
            }
          })
        }
      }
    }))
  }
})

// Helper to create mock NextRequest
function createMockRequest(url: string, options: { method: string; body?: any; headers?: Record<string, string> } = { method: 'GET' }) {
  const mockRequest = {
    url,
    method: options.method,
    json: async () => options.body,
    headers: {
      get: (name: string) => options.headers?.[name] || null
    }
  }
  return mockRequest as any
}

describe('POST /api/generate', () => {
  let handler: any

  beforeAll(async () => {
    try {
      const module = await import('@/app/api/generate/route')
      handler = module.POST
    } catch (error) {
      // Handler not implemented yet
    }
  })

  beforeEach(() => {
    jest.clearAllMocks()

    // Mock embedding generation
    ;(generateEmbedding as jest.Mock).mockResolvedValue({
      embedding: Array(1536).fill(0.1),
      model: 'text-embedding-3-small',
      usage: { prompt_tokens: 10, total_tokens: 10 }
    })

    // Mock authentication
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: { id: 'test-user-id', email: 'test@example.com' } },
      error: null
    })
  })

  // Test 1: 유효한 요청 시 플랫폼별 글 생성
  it('should generate posts for valid request', async () => {
    const profileId = '550e8400-e29b-41d4-a716-446655440000'
    const userId = 'test-user-id'

    // Mock profile exists
    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: profileId,
      userId: userId,
      name: 'Test Profile',
      description: 'Test Description'
    })

    // Mock brain references search results
    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([
        {
          id: 'brain-1',
          profile_id: profileId,
          label: '카페 작업 경험',
          content: '조용한 카페에서 작업하는 것을 좋아합니다.',
          similarity: 0.9
        },
        {
          id: 'brain-2',
          profile_id: profileId,
          label: '일상 루틴',
          content: '매일 아침 카페에서 일을 시작합니다.',
          similarity: 0.85
        }
      ])
      // Mock hand references search results
      .mockResolvedValueOnce([
        {
          id: 'hand-1',
          profile_id: profileId,
          label: '친근한 말투',
          content: '오늘도 좋은 하루 보내세요! 😊',
          similarity: 0.88
        }
      ])

    // Mock generatedPost creation
    mockPrismaInstance.generatedPost.create.mockResolvedValue({
      id: 'post-123',
      userId: userId,
      profileId: profileId,
      topic: '오늘 카페에서 일한 이야기',
      platform: 'instagram',
      content: '오늘 카페에서 작업하는 시간이 정말 행복했어요 ☕\n\n#카페 #일상',
      metadata: { hashtags: ['#카페', '#일상'], char_count: 120, tone: 'friendly' },
      posted: false,
      createdAt: new Date()
    })

    const request = createMockRequest('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        profile_id: profileId,
        topic: '오늘 카페에서 일한 이야기',
        platforms: ['instagram'],
        language: 'ko'
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.generated_posts).toHaveLength(1)
    expect(data.data.generated_posts[0].platform).toBe('instagram')
    expect(data.data.generated_posts[0].content).toBeTruthy()
  })

  // Test 2: 여러 플랫폼 동시 생성 (instagram, twitter, blog)
  it('should generate posts for multiple platforms', async () => {
    const profileId = '550e8400-e29b-41d4-a716-446655440000'
    const userId = 'test-user-id'

    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: profileId,
      userId: userId,
      name: 'Test Profile'
    })

    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])

    mockPrismaInstance.generatedPost.create
      .mockResolvedValueOnce({
        id: 'post-1',
        platform: 'instagram',
        content: 'Instagram content',
        createdAt: new Date()
      })
      .mockResolvedValueOnce({
        id: 'post-2',
        platform: 'twitter',
        content: 'Twitter content',
        createdAt: new Date()
      })
      .mockResolvedValueOnce({
        id: 'post-3',
        platform: 'blog',
        content: 'Blog content',
        createdAt: new Date()
      })

    const request = createMockRequest('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        profile_id: profileId,
        topic: '테스트 주제',
        platforms: ['instagram', 'twitter', 'blog'],
        language: 'ko'
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.generated_posts).toHaveLength(3)
    expect(data.data.generated_posts.map((p: any) => p.platform)).toEqual(
      expect.arrayContaining(['instagram', 'twitter', 'blog'])
    )
  })

  // Test 3: 뇌 레퍼런스 검색 활용 확인
  it('should search brain references using pgvector', async () => {
    const profileId = '550e8400-e29b-41d4-a716-446655440000'

    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: profileId,
      userId: 'test-user-id'
    })

    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([
        { id: 'brain-1', content: 'Brain reference 1', similarity: 0.9 }
      ])
      .mockResolvedValueOnce([])

    mockPrismaInstance.generatedPost.create.mockResolvedValue({
      id: 'post-1',
      platform: 'instagram',
      content: 'Generated content'
    })

    const request = createMockRequest('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        profile_id: profileId,
        topic: '테스트',
        platforms: ['instagram'],
        language: 'ko'
      }
    })

    await handler(request)

    // Verify $queryRaw was called (for brain and hand reference searches)
    expect(mockPrismaInstance.$queryRaw).toHaveBeenCalledTimes(2)
  })

  // Test 4: 손 레퍼런스 검색 활용 확인
  it('should search hand references using pgvector', async () => {
    const profileId = '550e8400-e29b-41d4-a716-446655440000'

    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: profileId,
      userId: 'test-user-id'
    })

    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        { id: 'hand-1', content: 'Hand reference 1', similarity: 0.85 }
      ])

    mockPrismaInstance.generatedPost.create.mockResolvedValue({
      id: 'post-1',
      platform: 'instagram',
      content: 'Generated content'
    })

    const request = createMockRequest('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        profile_id: profileId,
        topic: '테스트',
        platforms: ['instagram'],
        language: 'ko'
      }
    })

    await handler(request)

    // Verify $queryRaw was called twice (for brain and hand reference searches)
    expect(mockPrismaInstance.$queryRaw).toHaveBeenCalledTimes(2)
  })

  // Test 5: OpenAI API 호출 확인
  it('should call OpenAI GPT-4 API', async () => {
    const OpenAI = require('openai').default
    const mockCreate = jest.fn().mockResolvedValue({
      choices: [{ message: { content: 'Generated text' } }],
      usage: { total_tokens: 100 }
    })

    OpenAI.mockImplementation(() => ({
      chat: { completions: { create: mockCreate } }
    }))

    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440000',
      userId: 'test-user-id'
    })

    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])

    mockPrismaInstance.generatedPost.create.mockResolvedValue({
      id: 'post-1',
      platform: 'instagram',
      content: 'Generated text'
    })

    const request = createMockRequest('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        profile_id: '550e8400-e29b-41d4-a716-446655440000',
        topic: '테스트',
        platforms: ['instagram'],
        language: 'ko'
      }
    })

    await handler(request)

    expect(mockCreate).toHaveBeenCalled()
  })

  // Test 6: generated_posts 테이블 저장 확인
  it('should save to generated_posts table', async () => {
    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440000',
      userId: 'test-user-id'
    })

    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])

    mockPrismaInstance.generatedPost.create.mockResolvedValue({
      id: 'post-123',
      userId: 'test-user-id',
      profileId: 'profile-123',
      topic: '테스트',
      platform: 'instagram',
      content: 'Generated content',
      metadata: {},
      posted: false,
      createdAt: new Date()
    })

    const request = createMockRequest('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        profile_id: '550e8400-e29b-41d4-a716-446655440000',
        topic: '테스트',
        platforms: ['instagram'],
        language: 'ko'
      }
    })

    await handler(request)

    expect(mockPrismaInstance.generatedPost.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: 'test-user-id',
          profileId: '550e8400-e29b-41d4-a716-446655440000',
          topic: '테스트',
          platform: 'instagram',
          content: expect.any(String)
        })
      })
    )
  })

  // Test 7: 에러 처리 (profile_id 없음, OpenAI API 실패)
  it('should handle errors when profile not found', async () => {
    mockPrismaInstance.profile.findUnique.mockResolvedValue(null)

    const request = createMockRequest('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        profile_id: '650e8400-e29b-41d4-a716-446655440000',
        topic: '테스트',
        platforms: ['instagram'],
        language: 'ko'
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(404)
    expect(data.success).toBe(false)
    expect(data.error).toContain('프로필')
  })

  it('should handle OpenAI API errors', async () => {
    const OpenAI = require('openai').default
    const mockCreate = jest.fn().mockRejectedValue(new Error('OpenAI API error'))

    OpenAI.mockImplementation(() => ({
      chat: { completions: { create: mockCreate } }
    }))

    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440000',
      userId: 'test-user-id'
    })

    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])

    const request = createMockRequest('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        profile_id: '550e8400-e29b-41d4-a716-446655440000',
        topic: '테스트',
        platforms: ['instagram'],
        language: 'ko'
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.success).toBe(false)
  })
})
