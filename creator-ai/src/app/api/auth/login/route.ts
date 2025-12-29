/**
 * POST /api/auth/login
 * Authenticate user with email and password
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { loginSchema } from '@/lib/validations/auth'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validatedData = loginSchema.parse(body)

    // Create Supabase client
    const supabase = await createRouteHandlerClient()

    // Sign in with email and password
    const { data, error } = await supabase.auth.signInWithPassword({
      email: validatedData.email,
      password: validatedData.password,
    })

    if (error) {
      return handleGenericError(error)
    }

    if (!data.user || !data.session) {
      return createErrorResponse('AUTH_ERROR', '로그인에 실패했습니다', 401)
    }

    // Return success response
    return NextResponse.json(
      {
        message: '로그인 성공',
        user: {
          id: data.user.id,
          email: data.user.email,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    return handleGenericError(error)
  }
}
