/**
 * Vector Search API Tests
 * POST /api/references/search
 * TICKET-012: pgvector 유사도 검색 구현
 */

import { POST } from '@/app/api/references/search/route'
import { NextRequest } from 'next/server'
import { generateEmbedding } from '@/lib/embeddings/openai-embedding'
import { prisma } from '@/lib/prisma'

// Mock Prisma client
jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  prisma: {
    $queryRaw: jest.fn()
  }
}))

// Mock OpenAI embedding
jest.mock('@/lib/embeddings/openai-embedding', () => ({
  generateEmbedding: jest.fn()
}))

describe('POST /api/references/search', () => {
  const mockGenerateEmbedding = generateEmbedding as jest.MockedFunction<typeof generateEmbedding>
  const mockPrismaQueryRaw = prisma.$queryRaw as jest.MockedFunction<typeof prisma.$queryRaw>

  beforeEach(() => {
    jest.clearAllMocks()

    // Default mock embedding response
    mockGenerateEmbedding.mockResolvedValue({
      embedding: new Array(1536).fill(0.1),
      model: 'text-embedding-3-small',
      usage: {
        prompt_tokens: 5,
        total_tokens: 5
      }
    })
  })

  async function createRequest(body: any): Promise<NextRequest> {
    const request = new Request('http://localhost:3000/api/references/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    })
    return request as unknown as NextRequest
  }

  it('[정상] 유효한 요청 시 유사 레퍼런스 반환', async () => {
    const mockResults = [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        profile_id: '123e4567-e89b-12d3-a456-426614174001',
        label: 'AI 기술 동향',
        content: '최신 AI 기술 트렌드...',
        similarity: 0.95,
        created_at: new Date('2025-12-29')
      },
      {
        id: '123e4567-e89b-12d3-a456-426614174002',
        profile_id: '123e4567-e89b-12d3-a456-426614174001',
        label: 'GPT-4 활용법',
        content: 'GPT-4를 활용한 방법...',
        similarity: 0.88,
        created_at: new Date('2025-12-28')
      }
    ]

    mockPrismaQueryRaw.mockResolvedValue(mockResults)

    const request = await createRequest({
      query_text: 'AI 기술에 대해 알려줘',
      type: 'brain',
      top_k: 3
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data).toHaveLength(2)
    expect(data.data[0].id).toBe('123e4567-e89b-12d3-a456-426614174000')
    expect(data.data[0].similarity).toBe(0.95)
    expect(data.data[1].id).toBe('123e4567-e89b-12d3-a456-426614174002')
    expect(data.data[1].similarity).toBe(0.88)
    expect(data.metadata.type).toBe('brain')
    expect(data.metadata.top_k).toBe(3)
    expect(mockGenerateEmbedding).toHaveBeenCalledWith('AI 기술에 대해 알려줘')
  })

  it('[정상] type="brain" 필터링 동작', async () => {
    const mockResults = [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        profile_id: '123e4567-e89b-12d3-a456-426614174001',
        label: 'Brain 레퍼런스',
        content: 'Brain content',
        similarity: 0.9,
        created_at: new Date('2025-12-29')
      }
    ]

    mockPrismaQueryRaw.mockResolvedValue(mockResults)

    const request = await createRequest({
      query_text: '테스트',
      type: 'brain',
      top_k: 3
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.metadata.type).toBe('brain')
    // Verify that the query was called (which means brain_references table was queried)
    expect(mockPrismaQueryRaw).toHaveBeenCalled()
  })

  it('[정상] type="hand" 필터링 동작', async () => {
    const mockResults = [
      {
        id: '123e4567-e89b-12d3-a456-426614174000',
        profile_id: '123e4567-e89b-12d3-a456-426614174001',
        label: 'Hand 레퍼런스',
        content: 'Hand content',
        similarity: 0.85,
        created_at: new Date('2025-12-29')
      }
    ]

    mockPrismaQueryRaw.mockResolvedValue(mockResults)

    const request = await createRequest({
      query_text: '테스트',
      type: 'hand',
      top_k: 3
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.metadata.type).toBe('hand')
    expect(mockPrismaQueryRaw).toHaveBeenCalled()
  })

  it('[정상] top_k 개수 제한 동작', async () => {
    const mockResults = [
      {
        id: '1',
        profile_id: 'p1',
        label: 'Ref 1',
        content: 'Content 1',
        similarity: 0.95,
        created_at: new Date()
      },
      {
        id: '2',
        profile_id: 'p1',
        label: 'Ref 2',
        content: 'Content 2',
        similarity: 0.90,
        created_at: new Date()
      }
    ]

    mockPrismaQueryRaw.mockResolvedValue(mockResults)

    const request = await createRequest({
      query_text: '테스트',
      type: 'brain',
      top_k: 2
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.metadata.top_k).toBe(2)
    expect(data.data.length).toBe(2)
  })

  it('[정상] 유사도 점수 내림차순 정렬 확인', async () => {
    const mockResults = [
      {
        id: '1',
        profile_id: 'p1',
        label: 'High similarity',
        content: 'Content 1',
        similarity: 0.95,
        created_at: new Date()
      },
      {
        id: '2',
        profile_id: 'p1',
        label: 'Medium similarity',
        content: 'Content 2',
        similarity: 0.85,
        created_at: new Date()
      },
      {
        id: '3',
        profile_id: 'p1',
        label: 'Low similarity',
        content: 'Content 3',
        similarity: 0.75,
        created_at: new Date()
      }
    ]

    mockPrismaQueryRaw.mockResolvedValue(mockResults)

    const request = await createRequest({
      query_text: '테스트',
      type: 'brain',
      top_k: 3
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)

    // Verify results are sorted in descending order
    const results = data.data
    for (let i = 0; i < results.length - 1; i++) {
      expect(results[i].similarity).toBeGreaterThanOrEqual(results[i + 1].similarity)
    }
  })
})
