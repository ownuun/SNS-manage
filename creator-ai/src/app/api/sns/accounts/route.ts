/**
 * GET /api/sns/accounts
 * Fetch all connected SNS accounts for the authenticated user
 */

import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase/server'
import { handleGenericError, createErrorResponse } from '@/lib/errors/api-errors'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    // Verify user is authenticated
    const supabase = await createRouteHandlerClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return createErrorResponse('UNAUTHORIZED', '로그인이 필요합니다', 401)
    }

    // Fetch all SNS accounts for this user
    const snsAccounts = await prisma.snsAccount.findMany({
      where: {
        userId: user.id,
      },
      select: {
        platform: true,
        accountId: true,
        accessToken: true,
        expiresAt: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    // Format response
    const accounts = snsAccounts.map((account) => ({
      platform: account.platform,
      account_id: account.accountId,
      access_token: account.accessToken,
      expires_at: account.expiresAt?.toISOString() || null,
    }))

    return NextResponse.json(
      {
        success: true,
        data: {
          accounts,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    return handleGenericError(error)
  } finally {
    await prisma.$disconnect()
  }
}
