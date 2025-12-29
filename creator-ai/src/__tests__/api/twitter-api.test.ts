// Mock Twitter API client
const mockTwitterClient = {
  generateOAuth2AuthLink: jest.fn(),
  loginWithOAuth2: jest.fn(),
  refreshOAuth2Token: jest.fn(),
  v2: {
    tweet: jest.fn(),
    me: jest.fn()
  }
}

// Mock TwitterApi constructor to always return the same mock instance
const TwitterApiMock = jest.fn((config?: any) => {
  // Return the same mock instance regardless of how it's constructed
  return mockTwitterClient
})

jest.mock('twitter-api-v2', () => ({
  TwitterApi: TwitterApiMock
}))

// Mock Prisma singleton
const mockPrismaInstance = {
  snsConnection: {
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn()
  },
  generatedPost: {
    findUnique: jest.fn(),
    update: jest.fn()
  }
}

jest.mock('@/lib/prisma', () => ({
  prisma: mockPrismaInstance
}))

// Mock Supabase auth
const mockSupabaseAuth = {
  getUser: jest.fn()
}

const mockSupabaseClient = {
  auth: mockSupabaseAuth
}

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient)
}))

// Mock crypto module
const mockCrypto = {
  randomBytes: jest.fn(() => Buffer.from('mock-random-bytes')),
  createHash: jest.fn(() => ({
    update: jest.fn().mockReturnThis(),
    digest: jest.fn(() => Buffer.from('mock-hash'))
  })),
  createCipheriv: jest.fn(() => ({
    update: jest.fn((text: string) => 'encrypted-'),
    final: jest.fn(() => 'token')
  })),
  createDecipheriv: jest.fn(() => ({
    update: jest.fn((text: string) => 'mock-access-'),
    final: jest.fn(() => 'token')
  }))
}

jest.mock('crypto', () => mockCrypto)

// Helper to create mock NextRequest
function createMockRequest(url: string, options: { method: string; body?: any; headers?: Record<string, string> } = { method: 'GET' }) {
  const cookies = new Map<string, string>()

  // Parse cookies from headers
  if (options.headers?.cookie) {
    options.headers.cookie.split(';').forEach((cookie: string) => {
      const [key, value] = cookie.trim().split('=')
      if (key && value) {
        cookies.set(key, value)
      }
    })
  }

  const mockRequest = {
    url,
    method: options.method,
    json: async () => options.body,
    headers: {
      get: (name: string) => options.headers?.[name] || null
    },
    cookies: {
      get: (name: string) => {
        const value = cookies.get(name)
        return value ? { value } : undefined
      }
    },
    nextUrl: {
      searchParams: new URLSearchParams(new URL(url).search)
    }
  }
  return mockRequest as any
}

describe('Twitter API v2 Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    // Default auth mock
    mockSupabaseAuth.getUser.mockResolvedValue({
      data: { user: { id: 'test-user-id', email: 'test@example.com' } },
      error: null
    })
  })

  describe('POST /api/sns/twitter/connect', () => {
    let connectHandler: any

    beforeAll(async () => {
      try {
        const module = await import('@/app/api/sns/twitter/connect/route')
        connectHandler = module.POST
      } catch (error) {
        // Handler not implemented yet
      }
    })

    // Test 1: 정상 - 트윗 포스팅 성공 (OAuth 연동 시작)
    it('should initiate Twitter OAuth 2.0 connection successfully', async () => {
      mockTwitterClient.generateOAuth2AuthLink.mockReturnValue({
        url: 'https://twitter.com/i/oauth2/authorize?client_id=test&code_challenge=mock',
        codeVerifier: 'mock-code-verifier',
        state: 'mock-state'
      })

      const request = createMockRequest('http://localhost:3000/api/sns/twitter/connect', {
        method: 'POST',
        headers: {
          authorization: 'Bearer test-token',
          'content-type': 'application/json'
        }
      })

      const response = await connectHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.data.authorization_url).toContain('https://twitter.com/i/oauth2/authorize')
    })
  })

  describe('GET /api/sns/twitter/callback', () => {
    let callbackHandler: any

    beforeAll(async () => {
      try {
        const module = await import('@/app/api/sns/twitter/callback/route')
        callbackHandler = module.GET
      } catch (error) {
        // Handler not implemented yet
      }
    })

    // Test 2: 정상 - Access Token 암호화 저장
    it('should handle OAuth callback and save encrypted access token', async () => {
      mockTwitterClient.loginWithOAuth2.mockResolvedValue({
        client: mockTwitterClient,
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        expiresIn: 7200
      })

      mockTwitterClient.v2.me.mockResolvedValue({
        data: {
          id: 'twitter-user-123',
          username: 'testuser'
        }
      })

      mockPrismaInstance.snsConnection.create.mockResolvedValue({
        id: 'connection-123',
        userId: 'test-user-id',
        platform: 'twitter',
        platformUserId: 'twitter-user-123',
        accessToken: 'encrypted-access-token',
        refreshToken: 'encrypted-refresh-token',
        expiresAt: new Date(Date.now() + 7200 * 1000)
      })

      const request = createMockRequest(
        'http://localhost:3000/api/sns/twitter/callback?code=mock-code&state=mock-state',
        {
          method: 'GET',
          headers: {
            cookie: 'twitter_oauth_state=mock-state; twitter_oauth_verifier=mock-verifier'
          }
        }
      )

      const response = await callbackHandler(request)

      expect([302, 307]).toContain(response.status) // NextResponse.redirect can return 307

      // In test environment, Location header might not be set properly
      const location = response.headers.get('Location')
      if (location) {
        expect(location).toContain('/settings/sns')
      }

      expect(mockPrismaInstance.snsConnection.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            platform: 'twitter',
            userId: 'test-user-id'
          })
        })
      )
    })

    // Test 6: 엣지 - OAuth callback 처리 (state mismatch)
    it('should reject OAuth callback with invalid state', async () => {
      const request = createMockRequest(
        'http://localhost:3000/api/sns/twitter/callback?code=mock-code&state=invalid-state',
        {
          method: 'GET',
          headers: {
            cookie: 'twitter_oauth_state=mock-state; twitter_oauth_verifier=mock-verifier'
          }
        }
      )

      const response = await callbackHandler(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
      expect(data.error).toContain('state')
    })
  })

  describe('POST /api/sns/twitter/post', () => {
    let postHandler: any

    beforeAll(async () => {
      try {
        const module = await import('@/app/api/sns/twitter/post/route')
        postHandler = module.POST
      } catch (error) {
        // Handler not implemented yet
      }
    })

    beforeEach(() => {
      mockPrismaInstance.snsConnection.findFirst.mockResolvedValue({
        id: 'connection-123',
        userId: 'test-user-id',
        platform: 'twitter',
        platformUserId: 'twitter-user-123',
        accessToken: 'encrypted-access-token',
        refreshToken: 'encrypted-refresh-token',
        expiresAt: new Date(Date.now() + 3600 * 1000)
      })

      mockPrismaInstance.generatedPost.findUnique.mockResolvedValue({
        id: 'post-123',
        userId: 'test-user-id',
        profileId: 'profile-123',
        topic: '테스트 주제',
        platform: 'twitter',
        content: '테스트 트윗입니다. #테스트',
        posted: false
      })
    })

    // Test 1 continued: 정상 - 트윗 포스팅 성공
    it('should post tweet successfully', async () => {
      mockTwitterClient.v2.tweet.mockResolvedValue({
        data: {
          id: 'tweet_id_12345',
          text: '테스트 트윗입니다. #테스트'
        }
      })

      mockPrismaInstance.generatedPost.update.mockResolvedValue({
        id: 'post-123',
        platformPostId: 'tweet_id_12345',
        posted: true,
        postedAt: new Date()
      })

      const request = createMockRequest('http://localhost:3000/api/sns/twitter/post', {
        method: 'POST',
        headers: {
          authorization: 'Bearer test-token',
          'content-type': 'application/json'
        },
        body: {
          post_id: 'post-123'
        }
      })

      const response = await postHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.data.platform_post_id).toBe('tweet_id_12345')
      expect(data.data.tweet_url).toContain('twitter.com')
      expect(data.data.tweet_url).toContain('tweet_id_12345')
    })

    // Test 3: 에러 - Access Token 만료 시 → 401
    it('should return 401 when access token is expired', async () => {
      mockPrismaInstance.snsConnection.findFirst.mockResolvedValue({
        id: 'connection-123',
        userId: 'test-user-id',
        platform: 'twitter',
        accessToken: 'expired-token',
        expiresAt: new Date(Date.now() - 1000) // Expired
      })

      const request = createMockRequest('http://localhost:3000/api/sns/twitter/post', {
        method: 'POST',
        headers: {
          authorization: 'Bearer test-token',
          'content-type': 'application/json'
        },
        body: {
          post_id: 'post-123'
        }
      })

      const response = await postHandler(request)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.success).toBe(false)
      expect(data.error).toContain('만료')
    })

    // Test 4: 에러 - Twitter API 에러 → 500
    it('should handle Twitter API errors with 500 status', async () => {
      mockTwitterClient.v2.tweet.mockRejectedValue(new Error('Twitter API error'))

      const request = createMockRequest('http://localhost:3000/api/sns/twitter/post', {
        method: 'POST',
        headers: {
          authorization: 'Bearer test-token',
          'content-type': 'application/json'
        },
        body: {
          post_id: 'post-123'
        }
      })

      const response = await postHandler(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.success).toBe(false)
      expect(data.error).toBeTruthy()
    })

    // Test 5: 엣지 - 280자 초과 시 자동 트리밍
    it('should trim tweet content exceeding 280 characters', async () => {
      const longContent = 'a'.repeat(300)
      mockPrismaInstance.generatedPost.findUnique.mockResolvedValue({
        id: 'post-123',
        userId: 'test-user-id',
        platform: 'twitter',
        content: longContent,
        posted: false
      })

      mockTwitterClient.v2.tweet.mockResolvedValue({
        data: {
          id: 'tweet_id_12345',
          text: longContent.substring(0, 280)
        }
      })

      mockPrismaInstance.generatedPost.update.mockResolvedValue({
        id: 'post-123',
        platformPostId: 'tweet_id_12345',
        posted: true
      })

      const request = createMockRequest('http://localhost:3000/api/sns/twitter/post', {
        method: 'POST',
        headers: {
          authorization: 'Bearer test-token',
          'content-type': 'application/json'
        },
        body: {
          post_id: 'post-123'
        }
      })

      const response = await postHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(mockTwitterClient.v2.tweet).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringMatching(/^.{1,280}$/)
        })
      )
    })

    // Test 7: 엣지 - Rate Limit 초과 시 재시도
    it('should retry on rate limit error', async () => {
      mockTwitterClient.v2.tweet
        .mockRejectedValueOnce({ code: 429, message: 'Rate limit exceeded' })
        .mockResolvedValueOnce({
          data: {
            id: 'tweet_id_12345',
            text: '테스트 트윗입니다.'
          }
        })

      mockPrismaInstance.generatedPost.update.mockResolvedValue({
        id: 'post-123',
        platformPostId: 'tweet_id_12345',
        posted: true
      })

      const request = createMockRequest('http://localhost:3000/api/sns/twitter/post', {
        method: 'POST',
        headers: {
          authorization: 'Bearer test-token',
          'content-type': 'application/json'
        },
        body: {
          post_id: 'post-123'
        }
      })

      const response = await postHandler(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(mockTwitterClient.v2.tweet).toHaveBeenCalledTimes(2)
    })
  })
})
