/**
 * POST /api/auth/logout
 * Sign out the current user and clear session
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'

export async function POST(request: NextRequest) {
  try {
    // Create Supabase client
    const supabase = await createRouteHandlerClient()

    // Sign out user
    const { error } = await supabase.auth.signOut()

    if (error) {
      return handleGenericError(error)
    }

    // Return success response
    return NextResponse.json(
      {
        message: '로그아웃 성공',
      },
      { status: 200 }
    )
  } catch (error) {
    return handleGenericError(error)
  }
}
