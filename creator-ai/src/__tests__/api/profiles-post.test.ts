/**
 * TICKET-006: Profile Creation API Tests
 *
 * Tests for POST /api/profiles endpoint
 */

import { prisma } from '@/lib/prisma'

// Mock Supabase client for authentication
const mockSupabaseAuth = {
  getUser: jest.fn(),
}

const mockSupabaseClient = {
  auth: mockSupabaseAuth,
}

// Mock @supabase/supabase-js
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient),
}))

// Mock Prisma client
jest.mock('@/lib/prisma', () => ({
  prisma: {
    profile: {
      create: jest.fn(),
    },
  },
}))

// Mock PrismaClient constructor to return our mocked prisma instance
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn(() => ({
    profile: {
      create: jest.fn(),
      findMany: jest.fn(),
    },
  })),
}))

// Helper to create mock NextRequest
function createMockRequest(url: string, options: { method: string; body?: any; headers?: Record<string, string> } = { method: 'GET' }) {
  const mockRequest = {
    url,
    method: options.method,
    json: async () => options.body,
    headers: {
      get: (name: string) => options.headers?.[name] || null,
    },
  }
  return mockRequest as any
}

describe('POST /api/profiles', () => {
  let handler: any
  const mockUser = {
    id: 'test-user-id-123',
    email: 'test@example.com',
  }

  beforeAll(async () => {
    try {
      const module = await import('@/app/api/profiles/route')
      handler = module.POST
    } catch (error) {
      // Handler not implemented yet
    }
  })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('[정상] 유효한 데이터로 프로필 생성 성공', async () => {
    const mockProfile = {
      id: 'profile-uuid-123',
      userId: mockUser.id,
      name: '일상 계정',
      description: '친근하고 밝은 톤',
      createdAt: new Date('2025-01-15T11:00:00Z'),
      updatedAt: new Date('2025-01-15T11:00:00Z'),
    }

    // Mock authentication
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    })

    // Mock Prisma create
    ;(prisma.profile.create as jest.Mock).mockResolvedValue(mockProfile)

    const request = createMockRequest('http://localhost:3000/api/profiles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token',
      },
      body: {
        name: '일상 계정',
        description: '친근하고 밝은 톤',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.profile.name).toBe('일상 계정')
    expect(data.data.profile.description).toBe('친근하고 밝은 톤')
    expect(data.data.profile.id).toBeDefined()
    expect(prisma.profile.create).toHaveBeenCalledWith({
      data: {
        user_id: mockUser.id,
        name: '일상 계정',
        description: '친근하고 밝은 톤',
      },
    })
  })

  it('[에러] name 누락 시 400 반환', async () => {
    // Mock authentication
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    })

    const request = createMockRequest('http://localhost:3000/api/profiles', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json',
      },
      body: { description: '설명만 있음' },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toContain('프로필 이름은 필수입니다')
  })

  it('[에러] name이 빈 문자열일 때 400 반환', async () => {
    // Mock authentication
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    })

    const request = createMockRequest('http://localhost:3000/api/profiles', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json',
      },
      body: {
        name: '',
        description: '설명',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toContain('프로필 이름은 필수입니다')
  })

  it('[에러] name이 100자를 초과할 때 400 반환', async () => {
    // Mock authentication
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    })

    const longName = 'a'.repeat(101)
    const request = createMockRequest('http://localhost:3000/api/profiles', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json',
      },
      body: {
        name: longName,
        description: '설명',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toContain('100자 이내여야 합니다')
  })

  it('[에러] 인증되지 않은 사용자는 401 반환', async () => {
    // Mock authentication failure
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: null },
      error: { message: 'Not authenticated' },
    })

    const request = createMockRequest('http://localhost:3000/api/profiles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: {
        name: '일상 계정',
        description: '친근하고 밝은 톤',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.success).toBe(false)
    expect(data.error).toContain('인증이 필요합니다')
  })

  it('[정상] description 없이도 프로필 생성 가능', async () => {
    const mockProfile = {
      id: 'profile-uuid-456',
      userId: mockUser.id,
      name: '간단한 프로필',
      description: null,
      createdAt: new Date('2025-01-15T11:00:00Z'),
      updatedAt: new Date('2025-01-15T11:00:00Z'),
    }

    // Mock authentication
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    })

    // Mock Prisma create
    ;(prisma.profile.create as jest.Mock).mockResolvedValue(mockProfile)

    const request = createMockRequest('http://localhost:3000/api/profiles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token',
      },
      body: {
        name: '간단한 프로필',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.profile.name).toBe('간단한 프로필')
    expect(prisma.profile.create).toHaveBeenCalledWith({
      data: {
        user_id: mockUser.id,
        name: '간단한 프로필',
        description: undefined,
      },
    })
  })

  it('[엣지] name에 공백만 있을 때 400 반환', async () => {
    // Mock authentication
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    })

    const request = createMockRequest('http://localhost:3000/api/profiles', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer test-token',
        'Content-Type': 'application/json',
      },
      body: {
        name: '   ',
        description: '설명',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toContain('프로필 이름은 필수입니다')
  })
})
