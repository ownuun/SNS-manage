import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { PrismaClient } from '@prisma/client'
import { generateEmbedding } from '@/lib/embeddings/openai-embedding'
import { z } from 'zod'

const prisma = new PrismaClient()

const brainReferenceSchema = z.object({
  profile_id: z.string().uuid(),
  label: z.string().min(1).max(100),
  content: z.string().min(10)
})

export async function GET(request: NextRequest) {
  try {
    // 1. JWT 검증
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: '인증이 필요합니다.' },
        { status: 401 }
      )
    }

    const token = authHeader.replace('Bearer ', '')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: '인증이 필요합니다.' },
        { status: 401 }
      )
    }

    // 2. 쿼리 파라미터에서 profile_id 가져오기
    const { searchParams } = new URL(request.url)
    const profileId = searchParams.get('profile_id')

    if (!profileId) {
      return NextResponse.json(
        { success: false, error: 'profile_id가 필요합니다.' },
        { status: 400 }
      )
    }

    // 3. 프로필 소유권 확인
    const profile = await prisma.profile.findFirst({
      where: {
        id: profileId,
        userId: user.id
      }
    })

    if (!profile) {
      return NextResponse.json(
        { success: false, error: '프로필을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 4. 뇌 레퍼런스 목록 조회
    const brainReferences: any[] = await prisma.$queryRaw`
      SELECT id, profile_id, label, content, created_at
      FROM brain_references
      WHERE profile_id = ${profileId}::uuid
      ORDER BY created_at DESC
    `

    return NextResponse.json({
      success: true,
      data: brainReferences
    })
  } catch (error) {
    console.error('Brain reference fetch error:', error)
    return NextResponse.json(
      { success: false, error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1. JWT 검증
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { success: false, error: '인증이 필요합니다.' },
        { status: 401 }
      )
    }

    const token = authHeader.replace('Bearer ', '')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser(token)

    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: '인증이 필요합니다.' },
        { status: 401 }
      )
    }

    // 2. 요청 파싱 및 검증
    const body = await request.json()
    const validatedData = brainReferenceSchema.parse(body)

    // 3. 프로필 소유권 확인
    const profile = await prisma.profile.findFirst({
      where: {
        id: validatedData.profile_id,
        userId: user.id
      }
    })

    if (!profile) {
      return NextResponse.json(
        { success: false, error: '프로필을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 4. 임베딩 생성
    const embeddingResult = await generateEmbedding(validatedData.content)

    // 5. DB 저장 (pgvector)
    // NOTE: Prisma는 vector 타입을 직접 지원하지 않으므로 Raw SQL 사용
    const embeddingArray = `[${embeddingResult.embedding.join(',')}]`
    const metadata = JSON.stringify({
      model: embeddingResult.model,
      usage: embeddingResult.usage
    })

    await prisma.$executeRaw`
      INSERT INTO brain_references (id, profile_id, label, content, embedding, created_at)
      VALUES (
        gen_random_uuid(),
        ${validatedData.profile_id}::uuid,
        ${validatedData.label},
        ${validatedData.content},
        ${embeddingArray}::vector,
        NOW()
      )
    `

    // 6. 저장된 레코드 조회
    const brainReferences: any[] = await prisma.$queryRaw`
      SELECT id, profile_id, label, content, created_at
      FROM brain_references
      WHERE profile_id = ${validatedData.profile_id}::uuid
      ORDER BY created_at DESC
      LIMIT 1
    `

    return NextResponse.json({
      success: true,
      data: brainReferences[0]
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      )
    }

    console.error('Brain reference creation error:', error)
    return NextResponse.json(
      { success: false, error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
