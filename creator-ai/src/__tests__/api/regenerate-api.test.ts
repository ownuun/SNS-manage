// Mock Prisma singleton
const mockPrismaInstance = {
  generatedPost: {
    findUnique: jest.fn(),
    update: jest.fn()
  },
  profile: {
    findUnique: jest.fn()
  },
  $queryRaw: jest.fn()
}

jest.mock('@/lib/prisma', () => ({
  prisma: mockPrismaInstance
}))

// Mock Supabase client
const mockSupabaseAuth = {
  getUser: jest.fn()
}

const mockSupabaseClient = {
  auth: mockSupabaseAuth
}

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient)
}))

// Mock OpenAI
jest.mock('openai', () => {
  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => ({
      chat: {
        completions: {
          create: jest.fn().mockResolvedValue({
            id: 'chatcmpl-regenerate-test',
            model: 'gpt-4',
            choices: [
              {
                message: {
                  content: '재생성된 새로운 내용입니다 ✨\n\n#재생성 #새로운내용'
                },
                finish_reason: 'stop'
              }
            ],
            usage: {
              prompt_tokens: 120,
              completion_tokens: 60,
              total_tokens: 180
            }
          })
        }
      }
    }))
  }
})

// Mock embedding generation
jest.mock('@/lib/embeddings/openai-embedding', () => ({
  generateEmbedding: jest.fn().mockResolvedValue({
    embedding: Array(1536).fill(0.1),
    model: 'text-embedding-3-small',
    usage: { prompt_tokens: 10, total_tokens: 10 }
  })
}))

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

describe('POST /api/regenerate', () => {
  let handler: any

  beforeAll(async () => {
    try {
      const module = await import('@/app/api/regenerate/route')
      handler = module.POST
    } catch (error) {
      // Handler not implemented yet
    }
  })

  beforeEach(() => {
    jest.clearAllMocks()

    // Mock authentication
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: { id: 'test-user-id', email: 'test@example.com' } },
      error: null
    })
  })

  // Test 1: 재생성 성공
  it('should regenerate post successfully', async () => {
    const postId = '650e8400-e29b-41d4-a716-446655440000'
    const profileId = '550e8400-e29b-41d4-a716-446655440000'
    const userId = 'test-user-id'

    // Mock existing post
    mockPrismaInstance.generatedPost.findUnique.mockResolvedValue({
      id: postId,
      userId: userId,
      profileId: profileId,
      topic: '오늘의 일상',
      platform: 'instagram',
      content: '기존 내용입니다.',
      metadata: { hashtags: ['#일상'] },
      posted: false,
      createdAt: new Date('2025-01-17T10:00:00Z')
    })

    // Mock profile
    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: profileId,
      userId: userId,
      name: 'Test Profile',
      description: 'Test Description'
    })

    // Mock reference searches
    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([
        {
          id: 'brain-1',
          profile_id: profileId,
          label: '일상 루틴',
          content: '매일 아침 산책을 합니다.',
          similarity: 0.9
        }
      ])
      .mockResolvedValueOnce([
        {
          id: 'hand-1',
          profile_id: profileId,
          label: '친근한 말투',
          content: '오늘도 좋은 하루! 😊',
          similarity: 0.88
        }
      ])

    // Mock update
    mockPrismaInstance.generatedPost.update.mockResolvedValue({
      id: postId,
      userId: userId,
      profileId: profileId,
      topic: '오늘의 일상',
      platform: 'instagram',
      content: '재생성된 새로운 내용입니다 ✨\n\n#재생성 #새로운내용',
      metadata: {
        hashtags: ['#재생성', '#새로운내용'],
        char_count: 50,
        tone: 'friendly'
      },
      posted: false,
      createdAt: new Date('2025-01-17T15:30:00Z')
    })

    const request = createMockRequest('http://localhost:3000/api/regenerate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        post_id: postId
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.id).toBe(postId)
    expect(data.data.platform).toBe('instagram')
    expect(data.data.content).toBeTruthy()
  })

  // Test 2: 다른 내용으로 생성됨 (비교 검증)
  it('should generate different content than original', async () => {
    const postId = '650e8400-e29b-41d4-a716-446655440000'
    const profileId = '550e8400-e29b-41d4-a716-446655440000'
    const userId = 'test-user-id'
    const originalContent = '기존 내용입니다.'
    const regeneratedContent = '재생성된 새로운 내용입니다 ✨\n\n#재생성 #새로운내용'

    mockPrismaInstance.generatedPost.findUnique.mockResolvedValue({
      id: postId,
      userId: userId,
      profileId: profileId,
      topic: '오늘의 일상',
      platform: 'instagram',
      content: originalContent,
      metadata: {},
      posted: false,
      createdAt: new Date()
    })

    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: profileId,
      userId: userId,
      name: 'Test Profile'
    })

    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])

    mockPrismaInstance.generatedPost.update.mockResolvedValue({
      id: postId,
      userId: userId,
      profileId: profileId,
      topic: '오늘의 일상',
      platform: 'instagram',
      content: regeneratedContent,
      metadata: {},
      posted: false,
      createdAt: new Date()
    })

    const request = createMockRequest('http://localhost:3000/api/regenerate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        post_id: postId
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    // Verify content is different
    expect(data.data.content).not.toBe(originalContent)
    expect(data.data.content).toBe(regeneratedContent)
  })

  // Test 3: post_id 존재하지 않음 → 404
  it('should return 404 when post_id does not exist', async () => {
    mockPrismaInstance.generatedPost.findUnique.mockResolvedValue(null)

    const request = createMockRequest('http://localhost:3000/api/regenerate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        post_id: '750e8400-e29b-41d4-a716-446655440000'
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(404)
    expect(data.success).toBe(false)
    expect(data.error).toContain('게시물')
  })

  // Test 4: 다른 사용자의 글 재생성 시도 → 403
  it('should return 403 when trying to regenerate another user\'s post', async () => {
    const postId = '650e8400-e29b-41d4-a716-446655440000'

    // Mock post owned by different user
    mockPrismaInstance.generatedPost.findUnique.mockResolvedValue({
      id: postId,
      userId: 'other-user-id',
      profileId: '550e8400-e29b-41d4-a716-446655440000',
      topic: '다른 사용자의 글',
      platform: 'instagram',
      content: '다른 사용자의 내용',
      metadata: {},
      posted: false,
      createdAt: new Date()
    })

    const request = createMockRequest('http://localhost:3000/api/regenerate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        post_id: postId
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(403)
    expect(data.success).toBe(false)
    expect(data.error).toContain('권한')
  })

  // Test 5: OpenAI API 실패 시 재시도 (1회)
  it('should retry once when OpenAI API fails', async () => {
    const OpenAI = require('openai').default
    const mockCreate = jest.fn()
      // First call fails
      .mockRejectedValueOnce(new Error('OpenAI API temporary failure'))
      // Second call succeeds
      .mockResolvedValueOnce({
        id: 'chatcmpl-retry-success',
        model: 'gpt-4',
        choices: [
          {
            message: {
              content: '재시도 후 생성된 내용'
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

    OpenAI.mockImplementation(() => ({
      chat: { completions: { create: mockCreate } }
    }))

    const postId = '650e8400-e29b-41d4-a716-446655440000'
    const profileId = '550e8400-e29b-41d4-a716-446655440000'
    const userId = 'test-user-id'

    mockPrismaInstance.generatedPost.findUnique.mockResolvedValue({
      id: postId,
      userId: userId,
      profileId: profileId,
      topic: '테스트',
      platform: 'instagram',
      content: '기존 내용',
      metadata: {},
      posted: false,
      createdAt: new Date()
    })

    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: profileId,
      userId: userId,
      name: 'Test Profile'
    })

    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])

    mockPrismaInstance.generatedPost.update.mockResolvedValue({
      id: postId,
      content: '재시도 후 생성된 내용',
      createdAt: new Date()
    })

    const request = createMockRequest('http://localhost:3000/api/regenerate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        post_id: postId
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    // Verify retry happened
    expect(mockCreate).toHaveBeenCalledTimes(2)
  })

  // Test 6: OpenAI API 지속 실패 시 에러 반환
  it('should return error when OpenAI API fails persistently', async () => {
    const OpenAI = require('openai').default
    const mockCreate = jest.fn()
      .mockRejectedValueOnce(new Error('OpenAI API failure'))
      .mockRejectedValueOnce(new Error('OpenAI API failure'))

    OpenAI.mockImplementation(() => ({
      chat: { completions: { create: mockCreate } }
    }))

    const postId = '650e8400-e29b-41d4-a716-446655440000'
    const profileId = '550e8400-e29b-41d4-a716-446655440000'
    const userId = 'test-user-id'

    mockPrismaInstance.generatedPost.findUnique.mockResolvedValue({
      id: postId,
      userId: userId,
      profileId: profileId,
      topic: '테스트',
      platform: 'instagram',
      content: '기존 내용',
      metadata: {},
      posted: false,
      createdAt: new Date()
    })

    mockPrismaInstance.profile.findUnique.mockResolvedValue({
      id: profileId,
      userId: userId,
      name: 'Test Profile'
    })

    mockPrismaInstance.$queryRaw
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])

    const request = createMockRequest('http://localhost:3000/api/regenerate', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        post_id: postId
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.success).toBe(false)
    expect(data.error).toBeTruthy()
    // Verify retry was attempted
    expect(mockCreate).toHaveBeenCalledTimes(2)
  })
})
