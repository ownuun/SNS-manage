/**
 * POST /api/auth/signup
 * Create a new user account with email and password
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { signupSchema } from '@/lib/validations/auth'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validatedData = signupSchema.parse(body)

    // Create Supabase client
    const supabase = await createRouteHandlerClient()

    // Sign up user with Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email: validatedData.email,
      password: validatedData.password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/callback`,
      },
    })

    if (error) {
      return handleGenericError(error)
    }

    if (!data.user) {
      return createErrorResponse('INTERNAL_ERROR', '회원가입에 실패했습니다', 500)
    }

    // Return success response
    return NextResponse.json(
      {
        message: '회원가입 성공. 이메일 인증을 진행해주세요.',
        user: {
          id: data.user.id,
          email: data.user.email,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    return handleGenericError(error)
  }
}
