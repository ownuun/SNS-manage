/**
 * POST /api/sns/instagram/connect
 * Initialize Instagram OAuth flow and return authorization URL
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'
import { InstagramClient } from '@/lib/sns/instagram-client'

export async function POST(request: NextRequest) {
  try {
    // Verify user is authenticated
    const supabase = await createRouteHandlerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return createErrorResponse('UNAUTHORIZED', '로그인이 필요합니다', 401)
    }

    // Create Instagram client and get authorization URL
    const instagramClient = new InstagramClient()
    const authorizationUrl = instagramClient.getAuthorizationUrl()

    return NextResponse.json(
      {
        success: true,
        data: {
          authorization_url: authorizationUrl,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    return handleGenericError(error)
  }
}
