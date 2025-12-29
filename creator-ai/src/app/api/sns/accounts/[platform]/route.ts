/**
 * DELETE /api/sns/accounts/:platform
 * Disconnect a specific SNS account
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

// Platform validation schema
const platformSchema = z.enum(['instagram', 'twitter', 'blog', 'linkedin'])

interface RouteContext {
  params: Promise<{
    platform: string
  }>
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    // Verify user is authenticated
    const supabase = await createRouteHandlerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return createErrorResponse('UNAUTHORIZED', '로그인이 필요합니다', 401)
    }

    // Get platform from params
    const params = await context.params
    const { platform } = params

    if (!platform) {
      return createErrorResponse('INVALID_INPUT', 'Platform is required', 400)
    }

    // Validate platform
    const validationResult = platformSchema.safeParse(platform)
    if (!validationResult.success) {
      return createErrorResponse('INVALID_INPUT', '유효하지 않은 플랫폼입니다', 400)
    }

    // Check if account exists
    const existingAccount = await prisma.snsAccount.findFirst({
      where: {
        userId: user.id,
        platform: platform,
      },
    })

    if (!existingAccount) {
      return createErrorResponse('INVALID_INPUT', '연동된 계정을 찾을 수 없습니다', 404)
    }

    // Delete the account
    await prisma.snsAccount.delete({
      where: {
        id: existingAccount.id,
      },
    })

    return NextResponse.json(
      {
        success: true,
        message: '연동이 해제되었습니다.',
      },
      { status: 200 }
    )
  } catch (error) {
    return handleGenericError(error)
  }
}
