/**
 * GET /api/profiles
 * Retrieve profile list for authenticated user
 *
 * TICKET-005: Profile List API
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    // 1. JWT 토큰 검증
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

    const { data: { user }, error } = await supabase.auth.getUser(token)

    if (error || !user) {
      return NextResponse.json(
        { success: false, error: '유효하지 않은 토큰입니다.' },
        { status: 401 }
      )
    }

    // 2. 프로필 목록 조회 (뇌/손 레퍼런스 개수 포함)
    const profiles = await prisma.profile.findMany({
      where: { userId: user.id },
      select: {
        id: true,
        name: true,
        description: true,
        createdAt: true,
        _count: {
          select: {
            brainReferences: true,
            handReferences: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // 3. 응답 포맷팅
    const formattedProfiles = profiles.map((profile) => ({
      id: profile.id,
      name: profile.name,
      description: profile.description,
      brain_count: profile._count.brainReferences,
      hand_count: profile._count.handReferences,
      created_at: profile.createdAt
    }))

    return NextResponse.json({
      success: true,
      data: { profiles: formattedProfiles }
    })
  } catch (error) {
    console.error('Error fetching profiles:', error)
    return NextResponse.json(
      { success: false, error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/profiles
 * Create a new profile
 * TICKET-006: Profile Creation API
 */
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

    // 2. 요청 파싱
    const body = await request.json()
    const { name, description } = body

    // 3. 입력 검증
    if (!name || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: '프로필 이름은 필수입니다.' },
        { status: 400 }
      )
    }

    if (name.length > 100) {
      return NextResponse.json(
        { success: false, error: '프로필 이름은 100자 이내여야 합니다.' },
        { status: 400 }
      )
    }

    // 4. 프로필 생성
    const profile = await prisma.profile.create({
      data: {
        userId: user.id,
        name: name.trim(),
        description: description?.trim()
      }
    })

    return NextResponse.json({
      success: true,
      data: { profile }
    })
  } catch (error) {
    console.error('Profile creation error:', error)
    return NextResponse.json(
      { success: false, error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
