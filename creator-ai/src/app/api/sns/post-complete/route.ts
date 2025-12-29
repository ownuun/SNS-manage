/**
 * POST /api/sns/post-complete
 * Mark generated posts as completed after posting to SNS platforms
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { postCompleteSchema } from '@/lib/validations/sns'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json()
    const validatedData = postCompleteSchema.parse(body)

    // Create Supabase client and check authentication
    const supabase = await createRouteHandlerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return createErrorResponse('UNAUTHORIZED', '인증이 필요합니다', 401)
    }

    // Update generated_posts table
    // - Set posted = true
    // - Set posted_at = NOW()
    // - Only update posts belonging to the current user
    const result = await prisma.generatedPost.updateMany({
      where: {
        id: {
          in: validatedData.post_ids,
        },
        userId: user.id,
      },
      data: {
        posted: true,
        postedAt: new Date(),
      },
    })

    // Return success response with updated count
    return NextResponse.json(
      {
        success: true,
        data: {
          updated_count: result.count,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    return handleGenericError(error)
  }
}
