import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateEmbedding } from '@/lib/embeddings/openai-embedding'
import { z } from 'zod'

const searchRequestSchema = z.object({
  query_text: z.string().min(1, 'query_text는 필수입니다'),
  type: z.enum(['brain', 'hand'], 'type은 brain 또는 hand여야 합니다'),
  top_k: z.number().int().min(1).max(20).default(3)
})

interface SearchResult {
  id: string
  profile_id: string
  label: string
  content: string
  similarity: number
  created_at: Date
}

/**
 * pgvector 유사도 검색 실행
 * @param tableName 테이블명 (brain_references | hand_references)
 * @param queryVector 검색할 벡터 (string 형태)
 * @param topK 반환할 최대 개수
 */
async function executeVectorSearch(
  tableName: string,
  queryVector: string,
  topK: number
): Promise<SearchResult[]> {
  if (tableName === 'brain_references') {
    return prisma.$queryRaw`
      SELECT
        id,
        profile_id,
        label,
        content,
        (1 - (embedding <=> ${queryVector}::vector)) as similarity,
        created_at
      FROM brain_references
      WHERE embedding IS NOT NULL
      ORDER BY embedding <=> ${queryVector}::vector
      LIMIT ${topK}
    `
  } else {
    return prisma.$queryRaw`
      SELECT
        id,
        profile_id,
        label,
        content,
        (1 - (embedding <=> ${queryVector}::vector)) as similarity,
        created_at
      FROM hand_references
      WHERE embedding IS NOT NULL
      ORDER BY embedding <=> ${queryVector}::vector
      LIMIT ${topK}
    `
  }
}

/**
 * POST /api/references/search
 * pgvector 유사도 검색 API
 *
 * Request Body:
 * - query_text: string (검색 텍스트)
 * - type: 'brain' | 'hand' (레퍼런스 타입)
 * - top_k: number (반환할 최대 개수, 기본값 3)
 *
 * Response:
 * - success: boolean
 * - data: SearchResult[] (유사도 점수와 함께 정렬된 레퍼런스 목록)
 */
export async function POST(request: NextRequest) {
  try {
    // 1. 요청 파싱 및 검증
    const body = await request.json()
    const validatedData = searchRequestSchema.parse(body)

    // 2. 입력 텍스트를 OpenAI 임베딩으로 변환
    const embeddingResult = await generateEmbedding(validatedData.query_text)
    const queryVector = `[${embeddingResult.embedding.join(',')}]`

    // 3. pgvector 코사인 유사도 검색
    // 코사인 거리 연산자: <=> (1 - cosine similarity)
    // 값이 작을수록 유사도가 높음 (0에 가까울수록 유사)
    // Raw SQL을 사용한 pgvector 검색: 1 - (embedding <=> query_vector) = 코사인 유사도
    const tableName = validatedData.type === 'brain' ? 'brain_references' : 'hand_references'
    const results: SearchResult[] = await executeVectorSearch(
      tableName,
      queryVector,
      validatedData.top_k
    )

    // 4. 결과 반환 (유사도 점수 포함)
    return NextResponse.json({
      success: true,
      data: results,
      metadata: {
        query_text: validatedData.query_text,
        type: validatedData.type,
        top_k: validatedData.top_k,
        result_count: results.length
      }
    })

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }

    console.error('Vector search error:', error)
    return NextResponse.json(
      { success: false, error: '검색 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
