/**
 * POST /api/auth/google
 * Initialize Google OAuth flow and return redirect URL
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'

export async function POST(request: NextRequest) {
  try {
    // Create Supabase client
    const supabase = await createRouteHandlerClient()

    // Get the base URL for redirect
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

    // Initialize OAuth flow
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${baseUrl}/api/auth/google/callback`,
      },
    })

    if (error) {
      return handleGenericError(error)
    }

    if (!data.url) {
      return createErrorResponse('INTERNAL_ERROR', 'OAuth URL 생성에 실패했습니다', 500)
    }

    // Return OAuth URL
    return NextResponse.json(
      {
        url: data.url,
      },
      { status: 200 }
    )
  } catch (error) {
    return handleGenericError(error)
  }
}
