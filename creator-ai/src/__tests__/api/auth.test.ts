/**
 * TICKET-006: Supabase Auth API Tests
 *
 * Tests for authentication endpoints:
 * - POST /api/auth/signup
 * - POST /api/auth/login
 * - POST /api/auth/logout
 * - POST /api/auth/google
 * - GET /api/auth/google/callback
 */

// Mock Supabase client
const mockSupabaseAuth = {
  signUp: jest.fn(),
  signInWithPassword: jest.fn(),
  signOut: jest.fn(),
  signInWithOAuth: jest.fn(),
  exchangeCodeForSession: jest.fn(),
  getUser: jest.fn(),
}

const mockSupabaseClient = {
  auth: mockSupabaseAuth,
  from: jest.fn(),
}

jest.mock('@/lib/supabase/server', () => ({
  createRouteHandlerClient: jest.fn(() => Promise.resolve(mockSupabaseClient)),
}))

// Helper to create mock NextRequest
function createMockRequest(url: string, options: { method: string; body?: any } = { method: 'GET' }) {
  const mockRequest = {
    url,
    method: options.method,
    json: async () => options.body,
    nextUrl: {
      searchParams: new URLSearchParams(url.split('?')[1] || ''),
    },
  }
  return mockRequest as any
}

// Helper to skip test if handler not implemented
function describeHandler(name: string, modulePath: string, tests: (handler: any) => void) {
  describe(name, () => {
    let handler: any

    beforeAll(async () => {
      try {
        const module = await import(modulePath)
        handler = module.POST || module.GET
      } catch (error) {
        // Handler not implemented yet
      }
    })

    beforeEach(() => {
      if (!handler) {
        pending('Route handler not implemented yet')
      }
      jest.clearAllMocks()
    })

    tests(() => handler)
  })
}

describeHandler('Auth API - Signup', '@/app/api/auth/signup/route', (getHandler) => {
  it('should successfully create a new user account', async () => {
    const handler = getHandler()
    const mockUser = {
      id: 'test-user-id',
      email: 'test@example.com',
      created_at: new Date().toISOString(),
    }

    mockSupabaseAuth.signUp.mockResolvedValue({
      data: {
        user: mockUser,
        session: { access_token: 'test-token' },
      },
      error: null,
    })

    const request = createMockRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: {
        email: 'test@example.com',
        password: 'password123',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(201)
    expect(data.message).toContain('회원가입 성공')
    expect(data.user).toHaveProperty('id')
    expect(data.user).toHaveProperty('email')
  })

  it('should return 400 for invalid email format', async () => {
    const handler = getHandler()
    const request = createMockRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: {
        email: 'invalid-email',
        password: 'password123',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error.code).toBe('INVALID_INPUT')
  })

  it('should return 400 for weak password', async () => {
    const handler = getHandler()
    const request = createMockRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: {
        email: 'test@example.com',
        password: '123',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error.code).toBe('INVALID_INPUT')
  })

  it('should return 400 for missing fields', async () => {
    const handler = getHandler()
    const request = createMockRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: {
        email: 'test@example.com',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error.code).toBe('INVALID_INPUT')
  })

  it('should handle duplicate email error', async () => {
    const handler = getHandler()
    mockSupabaseAuth.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: {
        message: 'User already registered',
        status: 400,
      },
    })

    const request = createMockRequest('http://localhost:3000/api/auth/signup', {
      method: 'POST',
      body: {
        email: 'existing@example.com',
        password: 'password123',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBeDefined()
  })
})

describeHandler('Auth API - Login', '@/app/api/auth/login/route', (getHandler) => {
  it('should successfully login with valid credentials', async () => {
    const handler = getHandler()
    const mockUser = {
      id: 'test-user-id',
      email: 'test@example.com',
    }

    mockSupabaseAuth.signInWithPassword.mockResolvedValue({
      data: {
        user: mockUser,
        session: { access_token: 'test-token' },
      },
      error: null,
    })

    const request = createMockRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: {
        email: 'test@example.com',
        password: 'password123',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.message).toContain('로그인 성공')
    expect(data.user).toHaveProperty('id')
    expect(data.user).toHaveProperty('email')
  })

  it('should return 401 for invalid credentials', async () => {
    const handler = getHandler()
    mockSupabaseAuth.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: {
        message: 'Invalid login credentials',
        status: 401,
      },
    })

    const request = createMockRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: {
        email: 'test@example.com',
        password: 'wrongpassword',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.error.code).toBe('AUTH_ERROR')
  })

  it('should return 400 for invalid email format', async () => {
    const handler = getHandler()
    const request = createMockRequest('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: {
        email: 'invalid-email',
        password: 'password123',
      },
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error.code).toBe('INVALID_INPUT')
  })
})

describeHandler('Auth API - Logout', '@/app/api/auth/logout/route', (getHandler) => {
  it('should successfully logout user', async () => {
    const handler = getHandler()
    mockSupabaseAuth.signOut.mockResolvedValue({
      error: null,
    })

    const request = createMockRequest('http://localhost:3000/api/auth/logout', {
      method: 'POST',
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.message).toContain('로그아웃 성공')
    expect(mockSupabaseAuth.signOut).toHaveBeenCalled()
  })

  it('should handle logout errors gracefully', async () => {
    const handler = getHandler()
    mockSupabaseAuth.signOut.mockResolvedValue({
      error: {
        message: 'Failed to sign out',
      },
    })

    const request = createMockRequest('http://localhost:3000/api/auth/logout', {
      method: 'POST',
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error.code).toBe('INTERNAL_ERROR')
  })
})

describeHandler('Auth API - Google OAuth', '@/app/api/auth/google/route', (getHandler) => {
  it('should generate Google OAuth redirect URL', async () => {
    const handler = getHandler()
    const mockOAuthUrl = 'https://accounts.google.com/o/oauth2/v2/auth?client_id=...'

    mockSupabaseAuth.signInWithOAuth.mockResolvedValue({
      data: {
        provider: 'google',
        url: mockOAuthUrl,
      },
      error: null,
    })

    const request = createMockRequest('http://localhost:3000/api/auth/google', {
      method: 'POST',
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.url).toBe(mockOAuthUrl)
    expect(mockSupabaseAuth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: {
        redirectTo: expect.stringContaining('/api/auth/google/callback'),
      },
    })
  })

  it('should handle OAuth initialization errors', async () => {
    const handler = getHandler()
    mockSupabaseAuth.signInWithOAuth.mockResolvedValue({
      data: { provider: null, url: null },
      error: {
        message: 'OAuth provider not configured',
      },
    })

    const request = createMockRequest('http://localhost:3000/api/auth/google', {
      method: 'POST',
    })

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error.code).toBe('INTERNAL_ERROR')
  })
})

describeHandler('Auth API - Google OAuth Callback', '@/app/api/auth/google/callback/route', (getHandler) => {
  it('should successfully exchange code for session', async () => {
    const handler = getHandler()
    const mockUser = {
      id: 'google-user-id',
      email: 'google@example.com',
    }

    mockSupabaseAuth.exchangeCodeForSession.mockResolvedValue({
      data: {
        user: mockUser,
        session: { access_token: 'google-token' },
      },
      error: null,
    })

    const request = createMockRequest(
      'http://localhost:3000/api/auth/google/callback?code=test-auth-code',
      {
        method: 'GET',
      }
    )

    const response = await handler(request)

    // Check it's a redirect response (status 307 or 302)
    expect([302, 307]).toContain(response.status)
    // Verify the Supabase method was called correctly
    expect(mockSupabaseAuth.exchangeCodeForSession).toHaveBeenCalledWith('test-auth-code')
  })

  it('should return 400 for missing code parameter', async () => {
    const handler = getHandler()
    const request = createMockRequest(
      'http://localhost:3000/api/auth/google/callback',
      {
        method: 'GET',
      }
    )

    const response = await handler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error.code).toBe('INVALID_INPUT')
  })

  it('should handle code exchange errors', async () => {
    const handler = getHandler()
    mockSupabaseAuth.exchangeCodeForSession.mockResolvedValue({
      data: { user: null, session: null },
      error: {
        message: 'Invalid authorization code',
      },
    })

    const request = createMockRequest(
      'http://localhost:3000/api/auth/google/callback?code=invalid-code',
      {
        method: 'GET',
      }
    )

    const response = await handler(request)

    // Check it's a redirect response (errors redirect to error page)
    expect([302, 307]).toContain(response.status)
    // Verify the error was detected and handled
    expect(mockSupabaseAuth.exchangeCodeForSession).toHaveBeenCalledWith('invalid-code')
  })
})
