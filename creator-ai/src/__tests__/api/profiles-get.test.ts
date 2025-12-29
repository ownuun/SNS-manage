/**
 * TICKET-005: Profile List API Tests
 *
 * Tests for GET /api/profiles endpoint:
 * - Authenticated user's profile list
 * - Authorization header validation
 * - Invalid token handling
 */

// Mock Supabase client
const mockSupabaseAuth = {
  getUser: jest.fn(),
}

const mockSupabaseClient = {
  auth: mockSupabaseAuth,
}

// Mock Prisma client
const mockPrismaProfile = {
  findMany: jest.fn(),
}

const mockPrismaClient = {
  profile: mockPrismaProfile,
}

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient),
}))

jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => mockPrismaClient),
}))

// Helper to create mock NextRequest
function createMockRequest(url: string, headers: Record<string, string> = {}) {
  const mockRequest = {
    url,
    method: 'GET',
    headers: {
      get: (name: string) => headers[name.toLowerCase()] || null,
    },
  }
  return mockRequest as any
}

describe('GET /api/profiles', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('[정상] 인증된 사용자의 프로필 목록 반환', async () => {
    // Mock authenticated user
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: {
        user: {
          id: 'test-user-id',
          email: 'test@example.com',
        },
      },
      error: null,
    })

    // Mock profile data with counts
    mockPrismaProfile.findMany.mockResolvedValue([
      {
        id: 'profile-1',
        name: '일상 계정',
        description: '친근하고 밝은 톤',
        createdAt: new Date('2025-01-15T11:00:00Z'),
        _count: {
          brainReferences: 3,
          handReferences: 2,
        },
      },
      {
        id: 'profile-2',
        name: '비즈니스 계정',
        description: '전문적인 톤',
        createdAt: new Date('2025-01-14T10:00:00Z'),
        _count: {
          brainReferences: 1,
          handReferences: 1,
        },
      },
    ])

    const { GET } = await import('@/app/api/profiles/route')
    const request = createMockRequest('http://localhost:3000/api/profiles', {
      authorization: 'Bearer test-valid-token',
    })

    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(Array.isArray(data.data.profiles)).toBe(true)
    expect(data.data.profiles).toHaveLength(2)
    expect(data.data.profiles[0]).toHaveProperty('id')
    expect(data.data.profiles[0]).toHaveProperty('name')
    expect(data.data.profiles[0]).toHaveProperty('description')
    expect(data.data.profiles[0]).toHaveProperty('brain_count')
    expect(data.data.profiles[0]).toHaveProperty('hand_count')
    expect(data.data.profiles[0]).toHaveProperty('created_at')
    expect(data.data.profiles[0].brain_count).toBe(3)
    expect(data.data.profiles[0].hand_count).toBe(2)
  })

  it('[에러] Authorization 헤더 없으면 401 반환', async () => {
    const { GET } = await import('@/app/api/profiles/route')
    const request = createMockRequest('http://localhost:3000/api/profiles')

    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.success).toBe(false)
    expect(data.error).toBe('인증이 필요합니다.')
  })

  it('[에러] 유효하지 않은 토큰이면 401 반환', async () => {
    // Mock invalid token
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: null },
      error: {
        message: 'Invalid JWT',
        status: 401,
      },
    })

    const { GET } = await import('@/app/api/profiles/route')
    const request = createMockRequest('http://localhost:3000/api/profiles', {
      authorization: 'Bearer invalid-token',
    })

    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.success).toBe(false)
    expect(data.error).toBe('유효하지 않은 토큰입니다.')
  })

  it('[엣지케이스] 프로필이 없는 사용자는 빈 배열 반환', async () => {
    // Mock authenticated user
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: {
        user: {
          id: 'new-user-id',
          email: 'newuser@example.com',
        },
      },
      error: null,
    })

    // Mock empty profile list
    mockPrismaProfile.findMany.mockResolvedValue([])

    const { GET } = await import('@/app/api/profiles/route')
    const request = createMockRequest('http://localhost:3000/api/profiles', {
      authorization: 'Bearer test-valid-token',
    })

    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.profiles).toEqual([])
  })
})
