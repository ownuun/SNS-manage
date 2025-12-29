/**
 * POST /api/sns/post-complete - 포스팅 완료 기록 API 테스트
 * GET /api/history - 포스팅 기록 조회 API 테스트
 */

// Mock Prisma singleton
const mockPrismaInstance = {
  generatedPost: {
    updateMany: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  }
}

jest.mock('@/lib/prisma', () => ({
  prisma: mockPrismaInstance
}))

// Mock Supabase
const mockSupabaseAuth = {
  getUser: jest.fn()
}

const mockSupabaseClient = {
  auth: mockSupabaseAuth
}

jest.mock('@/lib/supabase/server', () => ({
  createRouteHandlerClient: jest.fn(() => mockSupabaseClient)
}))

// Helper to create mock NextRequest
function createMockRequest(url: string, options: { method: string; body?: any; headers?: Record<string, string> } = { method: 'GET' }) {
  const mockRequest = {
    url,
    method: options.method,
    json: async () => options.body,
    headers: {
      get: (name: string) => options.headers?.[name] || null
    },
    nextUrl: {
      searchParams: new URLSearchParams(url.split('?')[1] || '')
    }
  }
  return mockRequest as any
}

describe('POST /api/sns/post-complete', () => {
  let handler: any

  beforeAll(async () => {
    try {
      const module = await import('@/app/api/sns/post-complete/route')
      handler = module.POST
    } catch (error) {
      // Handler not implemented yet
    }
  })

  beforeEach(() => {
    jest.clearAllMocks()

    // Mock authentication by default
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: { id: 'test-user-id', email: 'test@example.com' } },
      error: null
    })
  })

  // Test 1: 정상 - 포스팅 완료 기록
  it('should mark posts as completed successfully', async () => {
    const postIds = ['550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002']

    mockPrismaInstance.generatedPost.updateMany.mockResolvedValue({
      count: 2
    })

    const request = createMockRequest('http://localhost:3000/api/sns/post-complete', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        post_ids: postIds
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.updated_count).toBe(2)
    expect(mockPrismaInstance.generatedPost.updateMany).toHaveBeenCalledWith({
      where: {
        id: { in: postIds },
        userId: 'test-user-id'
      },
      data: {
        posted: true,
        postedAt: expect.any(Date)
      }
    })
  })

  // Test 2: 정상 - generated_posts.posted = true 업데이트
  it('should update posted field to true', async () => {
    mockPrismaInstance.generatedPost.updateMany.mockResolvedValue({
      count: 1
    })

    const request = createMockRequest('http://localhost:3000/api/sns/post-complete', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        post_ids: ['550e8400-e29b-41d4-a716-446655440123']
      }
    })

    const response = await handler(request)

    expect(mockPrismaInstance.generatedPost.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          posted: true
        })
      })
    )
  })

  // Test 3: 정상 - generated_posts.posted_at 타임스탬프 기록
  it('should record posted_at timestamp', async () => {
    mockPrismaInstance.generatedPost.updateMany.mockResolvedValue({
      count: 1
    })

    const request = createMockRequest('http://localhost:3000/api/sns/post-complete', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        post_ids: ['550e8400-e29b-41d4-a716-446655440123']
      }
    })

    const response = await handler(request)

    expect(mockPrismaInstance.generatedPost.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          postedAt: expect.any(Date)
        })
      })
    )
  })

  // Test 4: 에러 - 존재하지 않는 post_id (업데이트된 레코드가 0개)
  it('should handle non-existent post_id', async () => {
    mockPrismaInstance.generatedPost.updateMany.mockResolvedValue({
      count: 0
    })

    const request = createMockRequest('http://localhost:3000/api/sns/post-complete', {
      method: 'POST',
      headers: {
        authorization: 'Bearer test-token',
        'content-type': 'application/json'
      },
      body: {
        post_ids: ['550e8400-e29b-41d4-a716-446655440999']
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.updated_count).toBe(0)
  })

  // Test 5: 에러 - 인증되지 않은 요청
  it('should reject unauthenticated requests', async () => {
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: null },
      error: { message: 'Not authenticated' }
    })

    const request = createMockRequest('http://localhost:3000/api/sns/post-complete', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: {
        post_ids: ['550e8400-e29b-41d4-a716-446655440123']
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error).toBeDefined()
  })
})

describe('GET /api/history', () => {
  let handler: any

  beforeAll(async () => {
    try {
      const module = await import('@/app/api/history/route')
      handler = module.GET
    } catch (error) {
      // Handler not implemented yet
    }
  })

  beforeEach(() => {
    jest.clearAllMocks()

    // Mock authentication by default
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: { id: 'test-user-id', email: 'test@example.com' } },
      error: null
    })
  })

  // Test 6: GET /api/history - 포스팅 기록 조회
  it('should retrieve posting history with pagination', async () => {
    const mockPosts = [
      {
        id: 'post-1',
        topic: '카페에서 일한 이야기',
        platform: 'instagram',
        posted: true,
        createdAt: new Date('2024-01-15')
      },
      {
        id: 'post-2',
        topic: '개발 팁',
        platform: 'twitter',
        posted: false,
        createdAt: new Date('2024-01-14')
      }
    ]

    mockPrismaInstance.generatedPost.findMany.mockResolvedValue(mockPosts)
    mockPrismaInstance.generatedPost.count.mockResolvedValue(2)

    const request = createMockRequest('http://localhost:3000/api/history?page=1&limit=20', {
      method: 'GET',
      headers: {
        authorization: 'Bearer test-token'
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.history).toHaveLength(2)
    expect(data.data.pagination).toEqual({
      page: 1,
      limit: 20,
      total: 2,
      total_pages: 1
    })
  })

  // Test 7: GET /api/history - 플랫폼 필터링
  it('should filter history by platform', async () => {
    const mockPosts = [
      {
        id: 'post-1',
        topic: '인스타그램 포스트',
        platform: 'instagram',
        posted: true,
        createdAt: new Date('2024-01-15')
      }
    ]

    mockPrismaInstance.generatedPost.findMany.mockResolvedValue(mockPosts)
    mockPrismaInstance.generatedPost.count.mockResolvedValue(1)

    const request = createMockRequest('http://localhost:3000/api/history?platform=instagram', {
      method: 'GET',
      headers: {
        authorization: 'Bearer test-token'
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(mockPrismaInstance.generatedPost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: 'test-user-id',
          platform: 'instagram'
        })
      })
    )
  })

  // Test 8: GET /api/history - 날짜 범위 필터링
  it('should filter history by date range', async () => {
    const mockPosts = [
      {
        id: 'post-1',
        topic: '최근 포스트',
        platform: 'twitter',
        posted: true,
        createdAt: new Date('2024-01-15')
      }
    ]

    mockPrismaInstance.generatedPost.findMany.mockResolvedValue(mockPosts)
    mockPrismaInstance.generatedPost.count.mockResolvedValue(1)

    const request = createMockRequest('http://localhost:3000/api/history?start_date=2024-01-01&end_date=2024-01-31', {
      method: 'GET',
      headers: {
        authorization: 'Bearer test-token'
      }
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(mockPrismaInstance.generatedPost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: 'test-user-id',
          createdAt: {
            gte: expect.any(Date),
            lte: expect.any(Date)
          }
        })
      })
    )
  })
})
