/**
 * Tests for POST /api/sns/post
 * Unified multi-platform posting endpoint
 */

import { POST } from '@/app/api/sns/post/route'
import { NextRequest } from 'next/server'

// Mock dependencies
jest.mock('@/lib/supabase/server')
jest.mock('@/lib/prisma')
jest.mock('@/lib/sns/instagram-client')
jest.mock('@/lib/sns/twitter-client')

describe('POST /api/sns/post', () => {
  const mockUser = { id: 'user-123', email: 'test@example.com' }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Authentication', () => {
    it('should reject unauthenticated requests', async () => {
      const { createRouteHandlerClient } = require('@/lib/supabase/server')
      createRouteHandlerClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: null },
            error: new Error('Unauthorized'),
          }),
        },
      })

      const request = new NextRequest('http://localhost:3000/api/sns/post', {
        method: 'POST',
        body: JSON.stringify({ post_ids: ['post-1'], platforms: ['instagram'] }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.success).toBe(false)
    })
  })

  describe('Input Validation', () => {
    it('should reject empty post_ids array', async () => {
      const { createRouteHandlerClient } = require('@/lib/supabase/server')
      createRouteHandlerClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser },
            error: null,
          }),
        },
      })

      const request = new NextRequest('http://localhost:3000/api/sns/post', {
        method: 'POST',
        body: JSON.stringify({ post_ids: [], platforms: ['instagram'] }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
    })

    it('should reject invalid platform values', async () => {
      const { createRouteHandlerClient } = require('@/lib/supabase/server')
      createRouteHandlerClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser },
            error: null,
          }),
        },
      })

      const request = new NextRequest('http://localhost:3000/api/sns/post', {
        method: 'POST',
        body: JSON.stringify({ post_ids: ['post-1'], platforms: ['invalid-platform'] }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.success).toBe(false)
    })
  })

  describe('Multi-platform Posting', () => {
    it('should successfully post to multiple platforms', async () => {
      const { createRouteHandlerClient } = require('@/lib/supabase/server')
      const { prisma } = require('@/lib/prisma')
      const { InstagramClient } = require('@/lib/sns/instagram-client')
      const { TwitterClient } = require('@/lib/sns/twitter-client')

      createRouteHandlerClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser },
            error: null,
          }),
        },
      })

      prisma.generatedPost.findUnique = jest
        .fn()
        .mockResolvedValueOnce({
          id: 'post-1',
          userId: mockUser.id,
          platform: 'instagram',
          content: 'Test Instagram post',
          metadata: {},
        })
        .mockResolvedValueOnce({
          id: 'post-2',
          userId: mockUser.id,
          platform: 'twitter',
          content: 'Test Twitter post',
          metadata: {},
        })

      prisma.snsAccount.findUnique = jest.fn().mockResolvedValue({
        userId: mockUser.id,
        platform: 'instagram',
        accessToken: 'encrypted-token',
        expiresAt: new Date(Date.now() + 86400000), // 1 day from now
      })

      prisma.snsConnection.findFirst = jest.fn().mockResolvedValue({
        userId: mockUser.id,
        platform: 'twitter',
        accessToken: 'encrypted-token',
        expiresAt: new Date(Date.now() + 86400000),
      })

      prisma.generatedPost.update = jest.fn().mockResolvedValue({})

      InstagramClient.prototype.createPost = jest.fn().mockResolvedValue({ id: 'ig-post-123' })
      TwitterClient.fromAccessToken = jest.fn().mockReturnValue({
        postTweet: jest.fn().mockResolvedValue({ id: 'tweet-456' }),
      })

      const request = new NextRequest('http://localhost:3000/api/sns/post', {
        method: 'POST',
        body: JSON.stringify({
          post_ids: ['post-1', 'post-2'],
          platforms: ['instagram', 'twitter'],
        }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.data.summary.total).toBe(2)
      expect(data.data.summary.success).toBe(2)
      expect(data.data.summary.failed).toBe(0)
    })

    it('should handle partial failures gracefully', async () => {
      const { createRouteHandlerClient } = require('@/lib/supabase/server')
      const { prisma } = require('@/lib/prisma')
      const { InstagramClient } = require('@/lib/sns/instagram-client')

      createRouteHandlerClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser },
            error: null,
          }),
        },
      })

      prisma.generatedPost.findUnique = jest
        .fn()
        .mockResolvedValueOnce({
          id: 'post-1',
          userId: mockUser.id,
          platform: 'instagram',
          content: 'Test post',
          metadata: {},
        })
        .mockResolvedValueOnce({
          id: 'post-2',
          userId: mockUser.id,
          platform: 'instagram',
          content: 'Test post 2',
          metadata: {},
        })

      prisma.snsAccount.findUnique = jest
        .fn()
        .mockResolvedValueOnce({
          userId: mockUser.id,
          platform: 'instagram',
          accessToken: 'encrypted-token',
          expiresAt: new Date(Date.now() + 86400000),
        })
        .mockResolvedValueOnce(null) // Second post has no account

      prisma.generatedPost.update = jest.fn().mockResolvedValue({})

      InstagramClient.prototype.createPost = jest.fn().mockResolvedValue({ id: 'ig-post-123' })

      const request = new NextRequest('http://localhost:3000/api/sns/post', {
        method: 'POST',
        body: JSON.stringify({
          post_ids: ['post-1', 'post-2'],
          platforms: ['instagram'],
        }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.data.summary.total).toBe(2)
      expect(data.data.summary.success).toBe(1)
      expect(data.data.summary.failed).toBe(1)
    })
  })

  describe('Error Handling', () => {
    it('should reject posting to non-existent post', async () => {
      const { createRouteHandlerClient } = require('@/lib/supabase/server')
      const { prisma } = require('@/lib/prisma')

      createRouteHandlerClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser },
            error: null,
          }),
        },
      })

      prisma.generatedPost.findUnique = jest.fn().mockResolvedValue(null)

      const request = new NextRequest('http://localhost:3000/api/sns/post', {
        method: 'POST',
        body: JSON.stringify({
          post_ids: ['non-existent'],
          platforms: ['instagram'],
        }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.data.results[0].status).toBe('failed')
      expect(data.data.results[0].error).toContain('존재하지 않는 포스트')
    })

    it('should reject posting to another user\'s post', async () => {
      const { createRouteHandlerClient } = require('@/lib/supabase/server')
      const { prisma } = require('@/lib/prisma')

      createRouteHandlerClient.mockResolvedValue({
        auth: {
          getUser: jest.fn().mockResolvedValue({
            data: { user: mockUser },
            error: null,
          }),
        },
      })

      prisma.generatedPost.findUnique = jest.fn().mockResolvedValue({
        id: 'post-1',
        userId: 'other-user',
        platform: 'instagram',
        content: 'Test post',
        metadata: {},
      })

      const request = new NextRequest('http://localhost:3000/api/sns/post', {
        method: 'POST',
        body: JSON.stringify({
          post_ids: ['post-1'],
          platforms: ['instagram'],
        }),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.data.results[0].status).toBe('failed')
      expect(data.data.results[0].error).toContain('접근할 수 없습니다')
    })
  })
})
